"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FileText,
  Clock,
  AlertCircle,
  CheckCircle2,
  Plus,
  Search,
  ArrowRight,
} from "lucide-react";
import { getStatusColor, getPriorityColor, formatDate, timeAgo } from "@/lib/constants";
import type { ComplaintStatus, Category } from "@/lib/types";

const CATEGORIES = [
  "Electrical",
  "Plumbing",
  "Cleaning",
  "Furniture",
  "IT & Network",
  "Laboratory Equipment",
  "Classroom Equipment",
  "Safety",
  "Other",
];

const STATUS_STEPS = [
  "Reported",
  "Reviewed",
  "Assigned",
  "In Progress",
  "Resolved",
  "Closed",
];

export default function StudentDashboard() {
  const router = useRouter();
  const { currentUser, complaints, isGuest } = useApp();
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");

  const myComplaints = useMemo(() => {
    if (!currentUser) return [];
    return complaints.filter((c) => c.studentId === currentUser.id);
  }, [complaints, currentUser]);

  const stats = useMemo(() => {
    const total = myComplaints.length;
    const pending = myComplaints.filter(
      (c) => c.status === "Reported" || c.status === "Reviewed" || c.status === "Assigned"
    ).length;
    const inProgress = myComplaints.filter((c) => c.status === "In Progress").length;
    const resolved = myComplaints.filter(
      (c) => c.status === "Resolved" || c.status === "Closed"
    ).length;
    return { total, pending, inProgress, resolved };
  }, [myComplaints]);

  const filteredComplaints = useMemo(() => {
    let result = [...myComplaints];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q) ||
          c.building.toLowerCase().includes(q)
      );
    }
    if (filterCategory) result = result.filter((c) => c.category === filterCategory);
    if (filterStatus) result = result.filter((c) => c.status === filterStatus);
    return result.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [myComplaints, search, filterCategory, filterStatus]);

  const recentComplaints = filteredComplaints.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Welcome back, {currentUser?.name?.split(" ")[0] || "Student"}!
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isGuest
              ? "You are in a private guest demo with sample records only."
              : "Here's what's happening with your complaints at KITSW, Warangal."}
          </p>
        </div>
        <Button
          variant="gradient"
          size="lg"
          onClick={() => router.push("/dashboard/report")}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Report a Campus Issue
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<FileText className="h-5 w-5 text-[#7865FF]" />}
          label="Total Complaints"
          value={stats.total}
          trend="+2 this month"
        />
        <StatCard
          icon={<Clock className="h-5 w-5 text-[#FFB84D]" />}
          label="Pending"
          value={stats.pending}
          trend="Awaiting review"
        />
        <StatCard
          icon={<AlertCircle className="h-5 w-5 text-[#00D4FF]" />}
          label="In Progress"
          value={stats.inProgress}
          trend="Being worked on"
        />
        <StatCard
          icon={<CheckCircle2 className="h-5 w-5 text-[#22C98B]" />}
          label="Resolved"
          value={stats.resolved}
          trend="Completed"
        />
      </div>

      {/* Recent Complaints */}
      <Card className="glass-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Recent Complaints</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/dashboard/complaints")}
            className="gap-1 text-primary"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          {recentComplaints.length === 0 ? (
            <div className="py-12 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.03] border border-white/10">
                <FileText className="h-8 w-8 text-muted-foreground/40" />
              </div>
              <p className="text-sm font-medium text-foreground">No complaints yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                Report your first campus issue to get started.
              </p>
              <Button
                variant="gradient"
                size="sm"
                className="mt-4"
                onClick={() => router.push("/dashboard/report")}
              >
                Report an Issue
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {recentComplaints.map((c) => (
                <button
                  key={c.id}
                  onClick={() => router.push(`/dashboard/complaints/${c.id}`)}
                  className="w-full flex items-center gap-4 p-3 rounded-xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/10 transition-all text-left"
                >
                  <div className="flex-shrink-0 h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {c.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {c.id} · {c.category} · {c.building}
                    </p>
                  </div>
                  <div className="hidden sm:block text-right">
                    <Badge
                      variant="outline"
                      className="text-[10px] font-medium"
                      style={{
                        color: getStatusColor(c.status),
                        borderColor: `${getStatusColor(c.status)}40`,
                        background: `${getStatusColor(c.status)}15`,
                      }}
                    >
                      {c.status}
                    </Badge>
                    <p className="text-[10px] text-muted-foreground/60 mt-1">
                      {timeAgo(c.createdAt)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Status Tracker */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-base">Complaint Status Tracker</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between gap-1 overflow-x-auto pb-2">
            {STATUS_STEPS.map((step, i) => {
              const hasAny = myComplaints.some((c) => c.status === step);
              const count = myComplaints.filter((c) => c.status === step).length;
              const isLast = i === STATUS_STEPS.length - 1;
              return (
                <React.Fragment key={step}>
                  <div className="flex flex-col items-center gap-2 min-w-[80px]">
                    <div
                      className={cn(
                        "h-10 w-10 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all",
                        hasAny
                          ? "border-primary bg-primary/15 text-primary glow-violet"
                          : "border-white/10 bg-white/[0.02] text-muted-foreground/40"
                      )}
                    >
                      {hasAny ? <CheckCircle2 className="h-5 w-5" /> : i + 1}
                    </div>
                    <div className="text-center">
                      <p className={cn("text-[10px] font-medium", hasAny ? "text-foreground" : "text-muted-foreground/50")}>
                        {step}
                      </p>
                      <p className="text-[10px] text-muted-foreground/50">{count}</p>
                    </div>
                  </div>
                  {!isLast && (
                    <div className="flex-1 h-px bg-white/10 min-w-[16px] mb-6" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  trend,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  trend: string;
}) {
  return (
    <Card className="glass-card p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs text-muted-foreground/70 font-medium">{label}</p>
          <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
          <p className="text-[10px] text-muted-foreground/50 mt-1">{trend}</p>
        </div>
        <div className="h-10 w-10 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
          {icon}
        </div>
      </div>
    </Card>
  );
}
