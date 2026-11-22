"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  User,
  Building2,
  FileText,
  Image as ImageIcon,
  MessageSquare,
  Sparkles,
  Upload,
} from "lucide-react";
import {
  getStatusColor,
  getPriorityColor,
  formatDate,
  formatDateTime,
  timeAgo,
} from "@/lib/constants";
import type { ComplaintStatus } from "@/lib/types";

export default function ComplaintDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { complaints, currentUser, updateComplaintStatus, addNotification } = useApp();
  const [verificationNote, setVerificationNote] = useState("");

  const complaint = complaints.find((c) => c.id === params.id);

  if (!complaint) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center">
        <div className="text-center">
          <p className="text-sm text-muted-foreground">Complaint not found</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => router.push("/dashboard/complaints")}
          >
            Back to complaints
          </Button>
        </div>
      </div>
    );
  }

  const handleVerification = (resolved: boolean) => {
    const newStatus: ComplaintStatus = resolved ? "Resolved" : "Reopened";
    const note =
      verificationNote.trim() ||
      (resolved
        ? "Issue verified as resolved by student"
        : "Issue not resolved - reopened by student");

    updateComplaintStatus(complaint.id, newStatus, note, currentUser?.name, currentUser?.role);
    addNotification({
      type: resolved ? "task_completed" : "complaint_reopened",
      title: resolved ? "Complaint Resolved" : "Complaint Reopened",
      message: `Complaint ${complaint.id} has been ${resolved ? "resolved" : "reopened"}`,
      userId: complaint.studentId,
      complaintId: complaint.id,
    });
    setVerificationNote("");
  };

  const statusColor = getStatusColor(complaint.status);
  const priorityColor = getPriorityColor(complaint.priority);

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        {/* Back button */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl md:text-2xl font-bold text-foreground">
                {complaint.title}
              </h1>
              <Badge
                variant="outline"
                className="text-[10px] font-medium"
                style={{
                  color: statusColor,
                  borderColor: `${statusColor}40`,
                  background: `${statusColor}15`,
                }}
              >
                {complaint.status}
              </Badge>
              <Badge
                variant="outline"
                className="text-[10px] font-medium"
                style={{
                  color: priorityColor,
                  borderColor: `${priorityColor}40`,
                  background: `${priorityColor}15`,
                }}
              >
                {complaint.priority} Priority
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {complaint.id} · Submitted {formatDateTime(complaint.createdAt)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  Issue Description
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground/90 leading-relaxed">
                  {complaint.description}
                </p>
              </CardContent>
            </Card>

            {/* Location */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#00D4FF]" />
                  Location Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wide">
                      Building
                    </p>
                    <p className="text-sm font-medium text-foreground mt-0.5">
                      {complaint.building || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wide">
                      Floor
                    </p>
                    <p className="text-sm font-medium text-foreground mt-0.5">
                      {complaint.floor || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wide">
                      Room
                    </p>
                    <p className="text-sm font-medium text-foreground mt-0.5">
                      {complaint.room || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wide">
                      Category
                    </p>
                    <p className="text-sm font-medium text-foreground mt-0.5">
                      {complaint.category}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick report + AI metadata */}
            {(complaint.rawReport || complaint.aiConfidence || complaint.needsTriage) && (
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    Quick report details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {complaint.rawReport && (
                    <div>
                      <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wide">
                        Original note
                      </p>
                      <p className="mt-0.5 text-sm italic text-foreground/80">
                        &ldquo;{complaint.rawReport}&rdquo;
                      </p>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {complaint.aiConfidence !== undefined && (
                      <Badge
                        variant="outline"
                        className="text-[10px] font-medium text-primary"
                        style={{ borderColor: `${getStatusColor("Reported")}40` }}
                      >
                        AI confidence {complaint.aiConfidence}%
                      </Badge>
                    )}
                    {complaint.needsTriage && (
                      <Badge
                        variant="outline"
                        className="text-[10px] font-medium text-[#FFB84D]"
                      >
                        Needs staff triage
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Image */}
            {complaint.imageUrl && (
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <ImageIcon className="h-4 w-4 text-[#00D4FF]" />
                    Uploaded Image
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <img
                    src={complaint.imageUrl}
                    alt="Issue"
                    className="rounded-xl max-w-full h-auto border border-white/10"
                  />
                </CardContent>
              </Card>
            )}

            {/* Resolution Notes */}
            {complaint.resolutionNotes && (
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#22C98B]" />
                    Resolution Notes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-foreground/90 leading-relaxed">
                    {complaint.resolutionNotes}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Verification */}
            {complaint.status !== "Resolved" && complaint.status !== "Closed" && (
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-base">Resolution Verification</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground mb-3">
                    Has the issue been resolved? Your feedback helps improve campus maintenance.
                  </p>
                  <Textarea
                    placeholder="Add a note (optional)..."
                    value={verificationNote}
                    onChange={(e) => setVerificationNote(e.target.value)}
                    className="mb-3"
                  />
                  <div className="flex gap-2">
                    <Button
                      variant="gradient"
                      size="sm"
                      onClick={() => handleVerification(true)}
                      className="gap-2"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Issue Resolved
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleVerification(false)}
                      className="gap-2 text-[#FF647C] border-[#FF647C]/30 hover:bg-[#FF647C]/10"
                    >
                      <XCircle className="h-4 w-4" />
                      Still Not Fixed
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Student Info */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" />
                  Reported By
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="text-xs">
                      {complaint.studentName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {complaint.studentName}
                    </p>
                    <p className="text-[10px] text-muted-foreground/60">
                      {complaint.studentEmail}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Assignment */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-[#00D4FF]" />
                  Assignment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div>
                    <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wide">
                      Department
                    </p>
                    <p className="text-sm font-medium text-foreground mt-0.5">
                      {complaint.departmentId
                        ? complaint.departmentId.charAt(0).toUpperCase() +
                          complaint.departmentId.slice(1).replace("-", " ")
                        : "Not assigned"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wide">
                      Assigned Staff
                    </p>
                    <p className="text-sm font-medium text-foreground mt-0.5">
                      {complaint.assignedStaffName || "Not assigned"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#FFB84D]" />
                  Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {complaint.timeline.map((update, i) => (
                    <div key={update.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div
                          className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                          style={{
                            background: getStatusColor(update.status),
                          }}
                        />
                        {i < complaint.timeline.length - 1 && (
                          <div className="w-px h-full bg-white/10 mt-1" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 pb-3">
                        <p className="text-xs font-medium text-foreground">
                          {update.status}
                        </p>
                        <p className="text-[10px] text-muted-foreground/70 mt-0.5">
                          {update.note}
                        </p>
                        <p className="text-[10px] text-muted-foreground/50 mt-0.5">
                          {formatDateTime(update.createdAt)} · {update.author}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
