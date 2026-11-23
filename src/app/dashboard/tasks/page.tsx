"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Wrench,
  Clock,
  AlertCircle,
  CheckCircle2,
  Search,
  Filter,
  ArrowUpDown,
  Plus,
  FileText,
  MapPin,
  User,
  Building2,
  MessageSquare,
  Upload,
  Check,
  X,
} from "lucide-react";
import { getStatusColor, getPriorityColor, formatDate, timeAgo } from "@/lib/constants";
import type { ComplaintStatus, Priority } from "@/lib/types";

const STATUSES = [
  "Reported",
  "Reviewed",
  "Assigned",
  "In Progress",
  "Resolved",
  "Closed",
  "Reopened",
];

export default function StaffDashboard() {
  const router = useRouter();
  const { currentUser, tasks, complaints, updateTaskStatus, addWorkNote, settings } = useApp();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [filterPriority, setFilterPriority] = useState<string>("");
  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const [workNote, setWorkNote] = useState("");

  const myTasks = useMemo(() => {
    if (!settings.staffOnlyMyTasks) return tasks;
    if (!currentUser) return [];
    return tasks.filter((t) => t.staffId === currentUser.id);
  }, [tasks, currentUser, settings.staffOnlyMyTasks]);

  const stats = useMemo(() => {
    const total = myTasks.length;
    const pending = myTasks.filter((t) => t.status === "Assigned" || t.status === "Reported" || t.status === "Reviewed").length;
    const inProgress = myTasks.filter((t) => t.status === "In Progress").length;
    const completed = myTasks.filter((t) => t.status === "Resolved" || t.status === "Closed").length;
    return { total, pending, inProgress, completed };
  }, [myTasks]);

  const filteredTasks = useMemo(() => {
    let result = [...myTasks];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q) ||
          t.location.toLowerCase().includes(q)
      );
    }
    if (filterStatus) result = result.filter((t) => t.status === filterStatus);
    if (filterPriority) result = result.filter((t) => t.priority === filterPriority);
    return result.sort(
      (a, b) => new Date(b.assignedDate).getTime() - new Date(a.assignedDate).getTime()
    );
  }, [myTasks, search, filterStatus, filterPriority]);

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

  const handleStatusChange = (taskId: string, newStatus: ComplaintStatus) => {
    updateTaskStatus(taskId, newStatus);
  };

  const handleAddNote = (taskId: string) => {
    if (workNote.trim()) {
      addWorkNote(taskId, workNote);
      setWorkNote("");
    }
  };

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Maintenance Tasks
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage your assigned maintenance tasks
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            icon={<Wrench className="h-5 w-5 text-[#7865FF]" />}
            label="Assigned Tasks"
            value={stats.total}
            trend="Total assigned"
          />
          <StatCard
            icon={<Clock className="h-5 w-5 text-[#FFB84D]" />}
            label="Pending"
            value={stats.pending}
            trend="Awaiting start"
          />
          <StatCard
            icon={<AlertCircle className="h-5 w-5 text-[#00D4FF]" />}
            label="In Progress"
            value={stats.inProgress}
            trend="Currently working"
          />
          <StatCard
            icon={<CheckCircle2 className="h-5 w-5 text-[#22C98B]" />}
            label="Completed"
            value={stats.completed}
            trend="Finished"
          />
        </div>

        {/* Filters */}
        <Card className="p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
              <Input
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger>
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                {["Low", "Medium", "High", "Critical"].map((pri) => (
                  <SelectItem key={pri} value={pri}>
                    {pri}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </Card>

        {/* Task List */}
        <div className="space-y-3">
          {filteredTasks.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-sm font-medium text-foreground">No tasks found</p>
              <p className="text-xs text-muted-foreground mt-1">
                Try adjusting your filters.
              </p>
            </Card>
          ) : (
            filteredTasks.map((task) => (
              <Card key={task.id} className="glass-card p-4">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-semibold text-foreground">
                        {task.title}
                      </h3>
                      {getStatusBadge(task.status)}
                      {getPriorityBadge(task.priority)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {task.location}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground/60">
                      <span>{task.id}</span>
                      <span>·</span>
                      <span>Assigned: {formatDate(task.assignedDate)}</span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedTask(task.id)}
                    className="text-primary"
                  >
                    View Details
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Task Detail Modal */}
        {selectedTask && (
          <TaskDetailModal
            task={tasks.find((t) => t.id === selectedTask)!}
            complaint={complaints.find((c) => c.id === tasks.find((t) => t.id === selectedTask)?.complaintId)!}
            onClose={() => setSelectedTask(null)}
            onStatusChange={handleStatusChange}
            onAddNote={handleAddNote}
            workNote={workNote}
            setWorkNote={setWorkNote}
          />
        )}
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

function TaskDetailModal({
  task,
  complaint,
  onClose,
  onStatusChange,
  onAddNote,
  workNote,
  setWorkNote,
}: {
  task: any;
  complaint: any;
  onClose: () => void;
  onStatusChange: (id: string, status: any) => void;
  onAddNote: (taskId: string) => void;
  workNote: string;
  setWorkNote: (val: string) => void;
}) {
  const statusColor = getStatusColor(task.status);
  const priorityColor = getPriorityColor(task.priority);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#11182B] p-6 shadow-[0_24px_64px_-12px_rgba(0,0,0,0.8)]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Task Details</h2>
          <button onClick={onClose} className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/[0.06]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-semibold text-foreground">{task.title}</h3>
            <Badge
              variant="outline"
              className="text-[10px] font-medium"
              style={{
                color: statusColor,
                borderColor: `${statusColor}40`,
                background: `${statusColor}15`,
              }}
            >
              {task.status}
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
              {task.priority} Priority
            </Badge>
          </div>

          {/* Location */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{task.location}</span>
          </div>

          {/* Complaint Details */}
          {complaint && (
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10">
              <p className="text-xs text-muted-foreground/60 uppercase tracking-wide mb-1">
                Original Complaint
              </p>
              <p className="text-sm font-medium text-foreground">{complaint.title}</p>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{complaint.description}</p>
              <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground/60">
                <span>{complaint.id}</span>
                <span>·</span>
                <span>{complaint.category}</span>
                <span>·</span>
                <span>{complaint.building}</span>
              </div>
            </div>
          )}

          {/* Work Notes */}
          <div>
            <p className="text-xs text-muted-foreground/60 uppercase tracking-wide mb-2">
              Work Notes
            </p>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {task.workNotes.length === 0 ? (
                <p className="text-xs text-muted-foreground/50">No work notes yet</p>
              ) : (
                task.workNotes.map((note: string, i: number) => (
                  <div key={i} className="text-sm text-foreground/90 p-2 rounded-lg bg-white/[0.02] border border-white/10">
                    {note}
                  </div>
                ))
              )}
            </div>
            <div className="flex gap-2 mt-3">
              <Input
                placeholder="Add a work note..."
                value={workNote}
                onChange={(e) => setWorkNote(e.target.value)}
                className="flex-1"
              />
              <Button size="sm" onClick={() => onAddNote(task.id)}>
                Add
              </Button>
            </div>
          </div>

          {/* Status Actions */}
          <div className="pt-4 border-t border-white/10">
            <p className="text-xs text-muted-foreground/60 uppercase tracking-wide mb-2">
              Update Status
            </p>
            <div className="flex flex-wrap gap-2">
              {["Assigned", "In Progress", "Resolved"].map((status) => (
                <Button
                  key={status}
                  variant={task.status === status ? "gradient" : "outline"}
                  size="sm"
                  onClick={() => onStatusChange(task.id, status)}
                  className={task.status === status ? "glow-violet" : ""}
                >
                  {status}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}