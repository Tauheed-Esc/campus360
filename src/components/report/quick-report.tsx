"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowLeft,
  Camera,
  Check,
  ImagePlus,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { detectDuplicateComplaints, draftReport } from "@/lib/ai";
import {
  BUILDINGS,
  CATEGORIES,
  FLOORS,
  PRIORITIES,
  generateComplaintId,
} from "@/lib/constants";
import {
  clearReportDraft,
  loadReportDraft,
  saveReportDraft,
} from "@/lib/report-draft-storage";
import type {
  Category,
  Complaint,
  Priority,
  QuickReportDraft,
  SuggestedField,
} from "@/lib/types";
import { createLocalId } from "@/lib/utils";
import { SuggestionField } from "./suggestion-field";

const captureSchema = z
  .object({
    rawReport: z.string().trim().max(500, "Keep your note under 500 characters."),
    building: z.string(),
    floor: z.string(),
    photo: z
      .object({ name: z.string(), dataUrl: z.string() })
      .nullable()
      .optional(),
  })
  .refine(
    (data) => data.rawReport.trim().length >= 3 || Boolean(data.photo) || Boolean(data.building),
    {
      message: "Add a few words, a photo, or a location so the team knows what to look for.",
      path: ["rawReport"],
    }
  );

type CaptureValues = z.infer<typeof captureSchema>;

type EditableKey =
  | "title"
  | "description"
  | "category"
  | "priority"
  | "building"
  | "floor"
  | "room";

const editableKeys: EditableKey[] = [
  "title",
  "description",
  "category",
  "priority",
  "building",
  "floor",
  "room",
];

const buildingOptions = ["Near my location", ...BUILDINGS];

export function QuickReport() {
  const router = useRouter();
  const { currentUser, complaints, addComplaint, addNotification, isGuest, settings } = useApp();
  const userId = currentUser?.id ?? "anonymous";

  const [step, setStep] = useState<"capture" | "review">("capture");
  const [draft, setDraft] = useState<QuickReportDraft | null>(null);
  const [captureError, setCaptureError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationCoords, setLocationCoords] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<CaptureValues>({
    resolver: zodResolver(captureSchema),
    defaultValues: { rawReport: "", building: "", floor: "", photo: null },
  });

  const { control, setValue, reset, handleSubmit } = form;
  const values = useWatch({ control });
  const rawReport = values.rawReport ?? "";
  const building = values.building ?? "";
  const floor = values.floor ?? "";
  const photo = values.photo ?? null;

  useEffect(() => {
    const stored = loadReportDraft(userId);
    if (stored) {
      reset({
        rawReport: stored.rawReport ?? "",
        building: stored.building ?? "",
        floor: stored.floor ?? "",
        photo: stored.photoDataUrl
          ? { name: stored.photoName ?? "Attached photo", dataUrl: stored.photoDataUrl }
          : null,
      });
      if (stored.locationCoords) setLocationCoords(stored.locationCoords);
    }
    setHydrated(true);
  }, [reset, userId]);

  useEffect(() => {
    if (!hydrated) return;
    saveReportDraft(userId, {
      rawReport,
      building,
      floor,
      photoName: photo?.name,
      photoDataUrl: photo?.dataUrl,
      locationCoords: locationCoords ?? undefined,
      savedAt: new Date().toISOString(),
    });
  }, [building, floor, hydrated, locationCoords, photo, rawReport, userId]);

  const handlePhoto = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;

      const allowedTypes = ["image/png", "image/jpeg", "image/webp"];
      if (!allowedTypes.includes(file.type)) {
        setCaptureError("Please choose a PNG, JPG, or WEBP image.");
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        setCaptureError("Please choose an image under 2 MB.");
        return;
      }

      const reader = new FileReader();
      const dataUrl = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("read failed"));
        reader.readAsDataURL(file);
      });

      setValue("photo", { name: file.name, dataUrl }, { shouldValidate: true, shouldDirty: true });
      setCaptureError(null);
      toast.success("Photo attached");
    },
    [setValue]
  );

  const handleUseLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setCaptureError("Location isn't available here. Choose a building instead.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocationCoords(`${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`);
        setValue("building", "Near my location", { shouldValidate: true, shouldDirty: true });
        setValue("floor", "", { shouldDirty: true });
        setLocating(false);
        setCaptureError(null);
        toast.success("Location added");
      },
      () => {
        setLocating(false);
        setCaptureError("Couldn't get your location. Choose a building instead.");
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }, [setValue]);

  const generateDraft = handleSubmit((data) => {
    setDraft(
      draftReport({
        rawReport: data.rawReport ?? "",
        building: data.building || undefined,
        floor: data.floor || undefined,
        photoAttached: Boolean(data.photo),
      })
    );
    setCaptureError(null);
    setStep("review");
  });

  const patchField = useCallback((key: EditableKey, patch: Partial<SuggestedField<string>>) => {
    setDraft((previous) => {
      if (!previous) return previous;
      return {
        ...previous,
        [key]: { ...(previous[key] as SuggestedField<string>), ...patch },
      } as QuickReportDraft;
    });
  }, []);

  const changeField = useCallback(
    (key: EditableKey) => (value: string) =>
      patchField(key, {
        value,
        userValue: value,
        source: "user",
        edited: true,
      }),
    [patchField]
  );

  const useAiFor = useCallback(
    (key: EditableKey) => {
      setDraft((previous) => {
        if (!previous) return previous;
        const field = previous[key] as SuggestedField<string>;
        if (!field.aiValue) return previous;
        return {
          ...previous,
          [key]: { ...field, value: field.aiValue, source: "ai", edited: false },
        } as QuickReportDraft;
      });
    },
    []
  );

  const useMineFor = useCallback(
    (key: EditableKey) => {
      setDraft((previous) => {
        if (!previous) return previous;
        const field = previous[key] as SuggestedField<string>;
        if (!field.userValue) return previous;
        return {
          ...previous,
          [key]: { ...field, value: field.userValue, source: "user", edited: false },
        } as QuickReportDraft;
      });
    },
    []
  );

  const acceptAll = useCallback(() => {
    editableKeys.forEach((key) => useAiFor(key));
  }, [useAiFor]);

  const finalTitle = draft?.title.value || draft?.title.aiValue || "Campus issue report";
  const finalDescription =
    draft?.description.value || draft?.description.aiValue || "Issue reported via quick report.";
  const finalCategory = (draft?.category.value || draft?.category.aiValue || "Other") as Category;
  const finalPriority = (draft?.priority.value || draft?.priority.aiValue || "Medium") as Priority;
  const finalBuilding = draft?.building.value || "Location not specified";
  const finalFloor = draft?.floor.value || "Not specified";
  const finalRoom = draft?.room.value || "";
  const reviewNeedsTriage = Boolean(
    !draft?.building.value ||
      !rawReport.trim() ||
      finalCategory === "Other" ||
      (draft && draft.category.source === "ai" && draft.category.confidence < 45) ||
      (draft && draft.priority.source === "ai" && draft.priority.confidence < 45)
  );

  const duplicateId = draft
    ? detectDuplicateComplaints(finalTitle, finalDescription, complaints)
    : undefined;

  const aiFields = draft
    ? [draft.title, draft.description, draft.category, draft.priority].filter(
        (field) => field.source === "ai" && field.confidence > 0
      )
    : [];
  const aiConfidence = aiFields.length
    ? Math.round(aiFields.reduce((sum, field) => sum + field.confidence, 0) / aiFields.length)
    : undefined;

  const submitReport = useCallback(async () => {
    if (!draft) return;
    setSubmitting(true);

    try {
      const isLocalSession =
        isGuest || /^(student|staff|admin|guest)-/.test(currentUser?.id ?? "");

      let complaintId: string;
      if (isLocalSession) {
        complaintId = generateComplaintId(complaints.map((complaint) => complaint.id));
      } else {
        const { data: allocatedId, error: idError } = await supabase.rpc(
          "next_complaint_id"
        );
        if (idError || typeof allocatedId !== "string") {
          throw new Error("Could not allocate a complaint ID");
        }
        complaintId = allocatedId;
      }
      const usedAiFields = [
        draft.title.source === "ai" ? "title" : "",
        draft.description.source === "ai" ? "description" : "",
        draft.category.source === "ai" ? "category" : "",
        draft.priority.source === "ai" ? "priority" : "",
      ].filter(Boolean);

      const noteParts = [
        `Submitted via quick report: "${rawReport.trim() || "photo/location-only report"}"`,
        locationCoords ? `Location: ${locationCoords}` : "",
        photo ? `Photo attached: ${photo.name}` : "",
        usedAiFields.length
          ? `AI suggestions used: ${usedAiFields.join(", ")}`
          : "All fields kept as entered",
      ].filter(Boolean);

      const newComplaint: Complaint = {
        id: complaintId,
        title: finalTitle,
        description: finalDescription,
        category: finalCategory,
        priority: finalPriority,
        building: finalBuilding,
        floor: finalFloor,
        room: finalRoom,
        imageUrl: photo?.dataUrl,
        status: "Reported",
        studentId: currentUser?.id || "student-1",
        studentName: currentUser?.name || "Student",
        studentEmail: currentUser?.email || "student@kitw.ac.in",
        departmentId: undefined,
        assignedStaffName: undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        resolutionNotes: undefined,
        rawReport: rawReport.trim() || "Photo/location-only report",
        aiConfidence,
        needsTriage: reviewNeedsTriage,
        timeline: [
          {
            id: createLocalId("update"),
            complaintId,
            status: "Reported",
            note: noteParts.join(" · "),
            createdAt: new Date().toISOString(),
            author: currentUser?.name || "Student",
            authorRole: currentUser?.role ?? "student",
          },
        ],
      };

      addComplaint(newComplaint);
      addNotification({
        type: "complaint_submitted",
        title: "New Complaint Submitted",
        message: `Complaint ${complaintId} submitted: ${finalTitle}`,
        userId: currentUser?.id || "student-1",
        complaintId,
      });
      toast.success("Report submitted", {
        description: `${complaintId} is now with the maintenance team.`,
      });
      clearReportDraft(userId);
      router.push(`/dashboard/complaints/${complaintId}`);
    } catch {
      toast.error("Could not submit your report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }, [
    addComplaint,
    addNotification,
    aiConfidence,
    complaints,
    currentUser,
    draft,
    finalBuilding,
    finalCategory,
    finalDescription,
    finalFloor,
    finalPriority,
    finalRoom,
    finalTitle,
    isGuest,
    locationCoords,
    photo,
    rawReport,
    reviewNeedsTriage,
    router,
    userId,
  ]);

  return (
    <div className="mx-auto max-w-3xl p-4 pb-12 sm:p-6">
      <div className="mb-6">
        <div className="mb-2 flex items-center gap-2">
          <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-primary">
            Quick report
          </span>
          <span className="text-[10px] uppercase tracking-wide text-muted-foreground/60">
            {step === "capture" ? "Step 1 of 2" : "Step 2 of 2"}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Back to dashboard"
            onClick={() => router.push("/dashboard")}
            className="ml-auto"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </div>
        <h1 className="text-2xl font-bold text-foreground md:text-3xl">
          Report a campus issue
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          One line is enough. We&apos;ll draft the rest — you just check it.
        </p>
      </div>

      {step === "capture" ? (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-base">What did you notice?</CardTitle>
            <CardDescription>
              Type a short note, attach a photo, or pick a location. Any one of them works.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={generateDraft} className="space-y-5">
                <FormField
                  control={control}
                  name="rawReport"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Describe it in your own words</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          rows={3}
                          placeholder="e.g. water leakage in restroom"
                        />
                      </FormControl>
                      {settings.showQuickReportHints && (
                        <p className="text-xs text-muted-foreground/70">
                          Don&apos;t worry about category, priority, or perfect wording.
                        </p>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-foreground/90">
                      Photo <span className="font-normal text-muted-foreground">(optional)</span>
                    </p>
                    {photo ? (
                      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.dataUrl}
                          alt="Attached issue"
                          className="h-12 w-12 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs text-foreground">{photo.name}</p>
                          <p className="text-[10px] text-muted-foreground">Photo attached</p>
                        </div>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          aria-label="Remove photo"
                          onClick={() =>
                            setValue("photo", null, { shouldValidate: true, shouldDirty: true })
                          }
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex h-[4.5rem] w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-white/15 bg-white/[0.02] text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                      >
                        <Camera className="h-5 w-5" />
                        <span>Add a photo</span>
                        <span className="text-[10px] text-muted-foreground/60">
                          PNG, JPG, WEBP · max 2 MB
                        </span>
                      </button>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={handlePhoto}
                      aria-label="Upload issue photo"
                    />
                  </div>

                  <div className="space-y-2">
                    <FormField
                      control={control}
                      name="building"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Building{" "}
                            <span className="font-normal text-muted-foreground">(optional)</span>
                          </FormLabel>
                          <Select
                            value={field.value || undefined}
                            onValueChange={(value) => {
                              field.onChange(value);
                              if (value !== "Near my location") setLocationCoords(null);
                            }}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Choose a building" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {buildingOptions.map((option) => (
                                <SelectItem key={option} value={option}>
                                  {option}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-full gap-2"
                      disabled={locating}
                      onClick={handleUseLocation}
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      {locating ? "Getting location..." : "Use my current location"}
                    </Button>
                    <FormField
                      control={control}
                      name="floor"
                      render={({ field }) => (
                        <Select value={field.value || undefined} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Floor (optional)" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {FLOORS.map((option) => (
                              <SelectItem key={option} value={option}>
                                {option}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                </div>

                {captureError && (
                  <p role="alert" className="text-xs text-[#FF647C]">
                    {captureError}
                  </p>
                )}

                <Button type="submit" variant="gradient" size="lg" className="w-full gap-2">
                  <Sparkles className="h-4 w-4" />
                  Generate draft
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      ) : (
        draft && (
          <div className="space-y-4">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Does this look right?
                </CardTitle>
                <CardDescription>
                  We filled these from your note. Accept, keep yours, or edit anything before
                  submitting.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {duplicateId && (
                  <div className="rounded-xl border border-[#FFB84D]/30 bg-[#FFB84D]/10 p-3 text-xs text-[#FFB84D]">
                    A similar report ({duplicateId}) is already open. You can still submit — this
                    helps confirm the issue.
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <Button type="button" size="sm" variant="secondary" onClick={acceptAll}>
                    <Check className="mr-1 h-3.5 w-3.5" />
                    Accept all AI fields
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setStep("capture")}
                    className="gap-1"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Change my note
                  </Button>
                </div>

                <div className="space-y-3">
                  <SuggestionField
                    label="Issue title"
                    field={draft.title as SuggestedField<string>}
                    placeholder="Short title"
                    onChange={changeField("title")}
                    onUseAi={() => useAiFor("title")}
                    onUseMine={() => useMineFor("title")}
                  />
                  <SuggestionField
                    label="Description"
                    field={draft.description as SuggestedField<string>}
                    multiline
                    placeholder="What should the team know?"
                    onChange={changeField("description")}
                    onUseAi={() => useAiFor("description")}
                    onUseMine={() => useMineFor("description")}
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <SuggestionField
                      label="Category"
                      field={draft.category as SuggestedField<string>}
                      options={CATEGORIES}
                      onChange={changeField("category")}
                      onUseAi={() => useAiFor("category")}
                      onUseMine={() => useMineFor("category")}
                    />
                    <SuggestionField
                      label="Priority"
                      field={draft.priority as SuggestedField<string>}
                      options={PRIORITIES}
                      onChange={changeField("priority")}
                      onUseAi={() => useAiFor("priority")}
                      onUseMine={() => useMineFor("priority")}
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <SuggestionField
                      label="Building"
                      field={draft.building as SuggestedField<string>}
                      options={buildingOptions}
                      onChange={changeField("building")}
                      onUseAi={() => useAiFor("building")}
                      onUseMine={() => useMineFor("building")}
                    />
                    <SuggestionField
                      label="Floor"
                      field={draft.floor as SuggestedField<string>}
                      options={FLOORS}
                      onChange={changeField("floor")}
                      onUseAi={() => useAiFor("floor")}
                      onUseMine={() => useMineFor("floor")}
                    />
                    <SuggestionField
                      label="Room"
                      field={draft.room as SuggestedField<string>}
                      placeholder="e.g. A302"
                      onChange={changeField("room")}
                      onUseAi={() => useAiFor("room")}
                      onUseMine={() => useMineFor("room")}
                    />
                  </div>
                </div>

                {photo && (
                  <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <ImagePlus className="h-4 w-4 text-[#00D4FF]" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-foreground">Photo attached</p>
                      <p className="truncate text-[11px] text-muted-foreground/70">{photo.name}</p>
                    </div>
                    <span className="text-[10px] text-muted-foreground/60">Included in report</span>
                  </div>
                )}

                {reviewNeedsTriage && (
                  <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs text-primary/90">
                    Some details are unclear, so this report will be reviewed by staff first. You can
                    still submit it as-is.
                  </div>
                )}

                <div className="flex flex-col gap-2 pt-2 sm:flex-row">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep("capture")}
                    className="sm:w-auto"
                  >
                    Back
                  </Button>
                  <Button
                    type="button"
                    variant="gradient"
                    onClick={submitReport}
                    disabled={submitting}
                    className="flex-1 gap-2"
                  >
                    {submitting ? "Submitting..." : "Submit report"}
                    {!submitting && <Check className="h-4 w-4" />}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )
      )}
    </div>
  );
}
