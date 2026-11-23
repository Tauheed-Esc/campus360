"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Filter, ArrowUpDown, Plus, FileText, MapPin, User, Building2, MessageSquare, Upload, Check, X } from "lucide-react";
import { getStatusColor, getPriorityColor, formatDate, timeAgo } from "@/lib/constants";
import { demoDepartments } from "@/lib/demo-data";
import type { ComplaintStatus, Department, Priority, Profile } from "@/lib/types";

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

const STATUSES = [
  "Reported",
  "Reviewed",
  "Assigned",
  "In Progress",
  "Resolved",
  "Closed",
  "Reopened",
];

export default function AllComplaintsPage() {
  const router = useRouter();
  const { complaints, departments, profiles, saveComplaintManagement } = useApp();
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [filterPriority, setFilterPriority] = useState<string>("");
  const [selectedComplaint, setSelectedComplaint] = useState<string | null>(null);

  const filteredComplaints = useMemo(() => {
    let result = [...complaints];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q) ||
          c.studentName.toLowerCase().includes(q) ||
          c.building.toLowerCase().includes(q)
      );
    }
    if (filterCategory) result = result.filter((c) => c.category === filterCategory);
    if (filterStatus) result = result.filter((c) => c.status === filterStatus);
    if (filterPriority) result = result.filter((c) => c.priority === filterPriority);
    return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [complaints, search, filterCategory, filterStatus, filterPriority]);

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

  const selectedComplaintData = selectedComplaint ? complaints.find((c) => c.id === selectedComplaint) : null;

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              All Complaints
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Central complaint management for the campus
            </p>
          </div>
          <Button
            variant="gradient"
            onClick={() => router.push("/dashboard/report")}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            New Complaint
          </Button>
        </div>

        {/* Filters */}
        <Card className="p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
              <Input
                placeholder="Search complaints..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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

        {/* Complaint Table */}
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground/70">ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground/70">Student</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground/70">Issue</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground/70">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground/70">Building</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground/70">Priority</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground/70">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground/70">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground/70">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredComplaints.map((c) => (
                  <tr key={c.id} className="border-b border-white/[0.06] hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground/70">{c.id}</td>
                    <td className="px-4 py-3 text-foreground">{c.studentName}</td>
                    <td className="px-4 py-3 text-foreground max-w-[200px] truncate">{c.title}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.category}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.building}</td>
                    <td className="px-4 py-3">{getPriorityBadge(c.priority)}</td>
                    <td className="px-4 py-3">{getStatusBadge(c.status)}</td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(c.createdAt)}</td>
                    <td className="px-4 py-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedComplaint(c.id)}
                        className="text-primary"
                      >
                        Manage
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Complaint Detail Modal */}
        {selectedComplaintData && (
          <ComplaintDetailModal
            complaint={selectedComplaintData}
            departments={departments}
            profiles={profiles}
            onClose={() => setSelectedComplaint(null)}
            onSave={saveComplaintManagement}
          />
        )}
      </div>
    </div>
  );
}

function ComplaintDetailModal({
  complaint,
  departments,
  profiles,
  onClose,
  onSave,
}: {
  complaint: any;
  departments: Department[];
  profiles: Profile[];
  onClose: () => void;
  onSave: (
    id: string,
    changes: {
      departmentId?: string;
      assignedStaffId?: string;
      assignedStaffName?: string;
      status?: ComplaintStatus;
      priority?: Priority;
      note?: string;
    }
  ) => void;
}) {
  const [status, setStatus] = useState<ComplaintStatus>(complaint.status);
  const [priority, setPriority] = useState(complaint.priority);
  const [departmentId, setDepartmentId] = useState(complaint.departmentId || "");
  const [staffId, setStaffId] = useState(complaint.assignedStaffId || "");
  const [note, setNote] = useState("");

  const departmentOptions = departments.length ? departments : demoDepartments;
  const staffOptions = useMemo(() => {
    const realStaff = profiles
      .filter((profile) => profile.role === "staff")
      .map((profile) => ({ id: profile.id, name: profile.name }));
    if (realStaff.length) return realStaff;

    return Array.from(new Set(departmentOptions.map((department) => department.head).filter(Boolean)))
      .map((name) => ({
        id: `staff-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        name,
      }));
  }, [departmentOptions, profiles]);

  const assignmentChanged =
    departmentId !== (complaint.departmentId || "") ||
    staffId !== (complaint.assignedStaffId || "");
  const assignmentReady = Boolean(departmentId && staffId);
  const hasChanges =
    status !== complaint.status ||
    priority !== complaint.priority ||
    assignmentChanged ||
    note.trim().length > 0;

  const statusColor = getStatusColor(status);
  const priorityColor = getPriorityColor(priority);

  const handleSave = () => {
    const staffName = staffOptions.find((person) => person.id === staffId)?.name;

    onSave(complaint.id, {
      ...(assignmentChanged && assignmentReady
        ? {
            departmentId,
            assignedStaffId: staffId,
            assignedStaffName: staffName || staffId,
          }
        : {}),
      ...(status !== complaint.status ? { status } : {}),
      ...(priority !== complaint.priority ? { priority } : {}),
      ...(note.trim() ? { note: note.trim() } : {}),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#11182B] p-6 shadow-[0_24px_64px_-12px_rgba(0,0,0,0.8)]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Manage Complaint</h2>
          <button onClick={onClose} className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/[0.06]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-semibold text-foreground">{complaint.title}</h3>
            <Badge
              variant="outline"
              className="text-[10px] font-medium"
              style={{
                color: statusColor,
                borderColor: `${statusColor}40`,
                background: `${statusColor}15`,
              }}
            >
              {status}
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
              {priority}
            </Badge>
          </div>

          {/* Complaint Details */}
          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10">
            <p className="text-xs text-muted-foreground/60 uppercase tracking-wide mb-1">
              Complaint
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

          {/* Assignment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-muted-foreground/70 mb-1">Department</label>
              <Select value={departmentId} onValueChange={setDepartmentId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departmentOptions.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-xs text-muted-foreground/70 mb-1">Staff</label>
              <Select value={staffId} onValueChange={setStaffId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select staff" />
                </SelectTrigger>
                <SelectContent>
                  {staffOptions.map((person) => (
                    <SelectItem key={person.id} value={person.id}>
                      {person.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Status & Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-muted-foreground/70 mb-1">Status</label>
              <Select value={status} onValueChange={(v) => setStatus(v as ComplaintStatus)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-xs text-muted-foreground/70 mb-1">Priority</label>
              <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["Low", "Medium", "High", "Critical"].map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Note */}
          <div>
            <label className="block text-xs text-muted-foreground/70 mb-1">
              Management note <span className="font-normal">(optional)</span>
            </label>
            <Textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Add a short note for the timeline..."
              rows={2}
            />
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2 pt-4 border-t border-white/10">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="gradient"
              size="sm"
              onClick={handleSave}
              disabled={!hasChanges || (assignmentChanged && !assignmentReady)}
              className="gap-2"
            >
              <Check className="h-4 w-4" />
              Done
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}