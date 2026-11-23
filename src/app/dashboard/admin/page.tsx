"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  FileText,
  Clock,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  Users,
  Building2,
  Activity,
} from "lucide-react";
import { getStatusColor, getPriorityColor, formatDate, timeAgo } from "@/lib/constants";
import type { ComplaintStatus, Priority } from "@/lib/types";

export default function AdminDashboard() {
  const router = useRouter();
  const { complaints, departments, tasks, analytics, profiles, settings } = useApp();

  const stats = useMemo(() => {
    const total = complaints.length;
    const pending = complaints.filter(
      (c) => c.status === "Reported" || c.status === "Reviewed" || c.status === "Assigned"
    ).length;
    const inProgress = complaints.filter((c) => c.status === "In Progress").length;
    const resolved = complaints.filter(
      (c) => c.status === "Resolved" || c.status === "Closed"
    ).length;
    const critical = complaints.filter((c) => c.priority === "Critical").length;
    const resolvedRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
    return { total, pending, inProgress, resolved, critical, resolvedRate };
  }, [complaints]);

  const recentActivity = useMemo(() => {
    const allUpdates = complaints.flatMap((c) =>
      c.timeline.map((t) => ({ ...t, complaintId: c.id, complaintTitle: c.title }))
    );
    return allUpdates
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8)
      .map((update, index) => ({ ...update, activityKey: `${update.complaintId}-${update.id}-${index}` }));
  }, [complaints]);

  const staffMembers = useMemo(() => {
    return profiles.filter((p) => p.role === "staff");
  }, [profiles]);

  const getStatusBadge = (status: ComplaintStatus) => {
    const color = getStatusColor(status);
    return (
      <Badge
        variant="outline"
        className="text-[10px] font-medium"
        style={{
          color,
          borderColor: `${color}40`,
          background: `${color}15`,
        }}
      >
        {status}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: Priority) => {
    const color = getPriorityColor(priority);
    return (
      <Badge
        variant="outline"
        className="text-[10px] font-medium"
        style={{
          color,
          borderColor: `${color}40`,
          background: `${color}15`,
        }}
      >
        {priority}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Admin Dashboard
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Central command center for campus maintenance
            </p>
          </div>
          <Button
            variant="gradient"
            onClick={() => router.push("/dashboard/all-complaints")}
            className="gap-2"
          >
            <FileText className="h-4 w-4" />
            Manage Complaints
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            icon={<FileText className="h-5 w-5 text-[#7865FF]" />}
            label="Total Complaints"
            value={stats.total}
            trend={`${stats.resolvedRate}% resolved rate`}
          />
          <StatCard
            icon={<Clock className="h-5 w-5 text-[#FFB84D]" />}
            label="Pending"
            value={stats.pending}
            trend="Awaiting action"
          />
          <StatCard
            icon={<AlertCircle className="h-5 w-5 text-[#00D4FF]" />}
            label="In Progress"
            value={stats.inProgress}
            trend="Being handled"
          />
          <StatCard
            icon={<CheckCircle2 className="h-5 w-5 text-[#22C98B]" />}
            label="Resolved"
            value={stats.resolved}
            trend={`${stats.critical} critical`}
          />
        </div>

        {/* Critical Alerts */}
        {settings.adminShowCriticalAlerts && stats.critical > 0 && (
          <Card className="glass-card p-4 mb-6 border-[#FF647C]/20">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#FF647C]/10 border border-[#FF647C]/20 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-[#FF647C]" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {stats.critical} Critical Issues Require Immediate Attention
                </p>
                <p className="text-xs text-muted-foreground/70 mt-0.5">
                  Critical priority complaints are currently open and need escalation.
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Recent Activity */}
        {settings.adminShowSystemActivity && (
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#7865FF]" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {recentActivity.map((update) => (
                  <div
                    key={update.activityKey}
                    className="flex items-start gap-3 p-2 rounded-xl bg-white/[0.02] border border-white/[0.06]"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {update.note}
                      </p>
                      <p className="text-[10px] text-muted-foreground/60 mt-0.5">
                        {update.complaintId} · {update.author} · {timeAgo(update.createdAt)}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className="text-[10px] font-medium"
                      style={{
                        color: getStatusColor(update.status),
                        borderColor: `${getStatusColor(update.status)}40`,
                        background: `${getStatusColor(update.status)}15`,
                      }}
                    >
                      {update.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <Card className="glass-card p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#7865FF]/10 border border-[#7865FF]/20 flex items-center justify-center">
                <Building2 className="h-5 w-5 text-[#7865FF]" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground/70 font-medium">Departments</p>
                <p className="text-2xl font-bold text-foreground mt-1">{departments.length}</p>
              </div>
            </div>
          </Card>
          <Card className="glass-card p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#00D4FF]/10 border border-[#00D4FF]/20 flex items-center justify-center">
                <Users className="h-5 w-5 text-[#00D4FF]" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground/70 font-medium">Staff Members</p>
                <p className="text-2xl font-bold text-foreground mt-1">{staffMembers.length}</p>
              </div>
            </div>
          </Card>
          <Card className="glass-card p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#22C98B]/10 border border-[#22C98B]/20 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-[#22C98B]" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground/70 font-medium">Tasks Completed</p>
                <p className="text-2xl font-bold text-foreground mt-1">
                  {tasks.filter((t) => t.status === "Resolved" || t.status === "Closed").length}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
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
