"use client";

import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Plus } from "lucide-react";
import { generateAISuggestion } from "@/lib/ai";
import { CATEGORIES, PRIORITIES, getStatusColor, getPriorityColor } from "@/lib/constants";
import { ComplaintStatus, Priority, Category } from "@/lib/types";

export default function ReportIssuePage() {
  const router = useRouter();
  const { currentUser, addComplaint, addNotification } = useApp();
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Other" as Category,
    building: "",
    floor: "",
    room: "",
    priority: "Medium" as Priority,
    imageUrl: undefined as string | undefined,
  });
  const [aiSuggestion, setAISuggestion] = useState<{
    category: Category;
    priority: Priority;
    confidence: number;
    reasoning: string;
  } | null>(null);
  const [showAI, setShowAI] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name, value, type, options } = e.target;
      setForm((prev) => ({
        ...prev,
        [name]:
          type === "select-one"
            ? (options?.find((o) => o.value === value)?.label || value) as any
            : value,
      }));
    },
    []
  );

  const handleAI = useCallback(() => {
    if (!form.title.trim() || !form.description.trim()) {
      setError("Please enter both title and description for AI to analyze");
      return;
    }
    const suggestion = generateAISuggestion(form.title, form.description);
    setAISuggestion(suggestion);
    setShowAI(true);
    setError(null);
  }, [form.title, form.description]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitting(true);
      setError(null);

      try {
        const complaintId = `COMP-${new Date().getFullYear()}-${
          Math.floor(Math.random() * 900) + 100
        }.padStart(3, "0")}`;
        const newComplaint: any = {
          id: complaintId,
          title: form.title,
          description: form.description,
          category: aiSuggestion?.category || form.category,
          priority: aiSuggestion?.priority || form.priority,
          building: form.building,
          floor: form.floor,
          room: form.room,
          imageUrl: form.imageUrl,
          status: "Reported",
          studentId: currentUser?.id || "student-1",
          studentName: currentUser?.name || "Student",
          studentEmail: currentUser?.email || "student@kitw.ac.in",
          departmentId: undefined,
          assignedStaffName: undefined,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          resolutionNotes: undefined,
          timeline: [
            {
              id: `update-${Date.now()}`,
              complaintId: complaintId,
              status: "Reported",
              note: "Complaint submitted via Campus360",
              createdAt: new Date().toISOString(),
              author: currentUser?.name || "Student",
              authorRole: "student",
            },
          ],
        };

        addComplaint(newComplaint);
        addNotification({
          type: "complaint_submitted",
          title: "New Complaint Submitted",
          message: `Complaint ${complaintId} submitted: ${form.title}`,
          userId: currentUser?.id || "student-1",
          complaintId: complaintId,
        });

        router.push(`/dashboard/complaints/${complaintId}`);
      } catch (err) {
        setError("Failed to submit complaint. Please try again.");
      } finally {
        setSubmitting(false);
      }
    },
    [form, aiSuggestion, currentUser, addComplaint, addNotification, router]
  );

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Report a Campus Issue
          </h1>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/dashboard")}
            className="hidden sm:block"
          >
            ← Back
          </Button>
        </div>

        {/* AI Suggestions Panel */}
        {showAI && aiSuggestion && (
          <div className="mb-4 rounded-xl bg-primary/5 border border-primary/20 p-3">
            <div className="flex items-start gap-2">
              <div
                className="rounded-xl bg-primary/5 border border-primary/20 p-2 flex-shrink-0"
                style={{ width: 40, height: 40 }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#7865FF"
                  strokeWidth="2"
                >
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">
                  AI Suggested Category: {aiSuggestion.category}
                </p>
                <p className="text-xs text-muted-foreground/70 line-clamp-2">
                  {aiSuggestion.reasoning}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAI(false)}
              className="mt-2 w-full text-primary/80 hover:text-primary transition-colors"
            >
              Close suggestion
            </Button>
          </div>
        )}

        {/* Form */}
        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Issue Title */}
            <div>
              <label htmlFor="issueTitle" className="block text-sm font-medium text-foreground/90 mb-2">
                Issue Title <span className="text-[#FF647C]">*</span>
              </label>
              <Input
                id="issueTitle"
                name="title"
                type="text"
                placeholder="e.g., Flickering lights in Lecture Hall A302"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="issueDescription" className="block text-sm font-medium text-foreground/90 mb-2">
                Description <span className="text-[#FF647C]">*</span>
              </label>
              <Textarea
                id="issueDescription"
                name="description"
                placeholder="Describe the issue in detail... What happened? Where? When did it start?"
                value={form.description}
                onChange={handleChange}
                required
              />
            </div>

            {/* Category */}
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-foreground/90 mb-2">
                Category <span className="text-[#FF647C]">*</span>
              </label>
              <Select
                onValueChange={(val) => setForm((prev) => ({ ...prev, category: val as Category }))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue
                    className="pl-2 text-muted-foreground/60 placeholder:text-muted-foreground/60"
                  >
                    Select category
                  </SelectValue>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </SelectTrigger>
              </Select>
            </div>

            {/* Building */}
            <div>
              <label htmlFor="building" className="block text-sm font-medium text-foreground/90 mb-2">
                Building
              </label>
              <Input
                name="building"
                type="text"
                placeholder="e.g., Academic Block A"
                value={form.building}
                onChange={handleChange}
              />
            </div>

            {/* Floor */}
            <div>
              <label htmlFor="floor" className="block text-sm font-medium text-foreground/90 mb-2">
                Floor
              </label>
              <Input
                name="floor"
                type="text"
                placeholder="e.g., 3"
                value={form.floor}
                onChange={handleChange}
              />
            </div>

            {/* Room Number */}
            <div>
              <label htmlFor="room" className="block text-sm font-medium text-foreground/90 mb-2">
                Room Number
              </label>
              <Input
                name="room"
                type="text"
                placeholder="e.g., A302"
                value={form.room}
                onChange={handleChange}
              />
            </div>

            {/* Priority */}
            <div>
              <label htmlFor="priority" className="block text-sm font-medium text-foreground/90 mb-2">
                Priority
              </label>
              <Select
                onValueChange={(val) =>
                  setForm((prev) => ({ ...prev, priority: val as Priority }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue
                    className="pl-2 text-muted-foreground/60 placeholder:text-muted-foreground/60"
                  >
                    Select priority
                  </SelectValue>
                  <SelectContent>
                    {PRIORITIES.map((pri) => (
                      <SelectItem key={pri} value={pri}>
                        {pri}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </SelectTrigger>
              </Select>
            </div>

            {/* AI Suggestions */}
            <div className="mt-4 pt-4 border-t border-white/[0.06]">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleAI}
                className="flex items-center gap-2 w-full justify-center py-2"
                disabled={!form.title.trim() || !form.description.trim()}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#7865FF"
                  strokeWidth="2"
                >
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
                Get AI Suggestions
              </Button>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="gradient"
              size="lg"
              disabled={submitting}
              className="w-full"
            >
              {submitting ? "Submitting..." : "Submit Complaint"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}