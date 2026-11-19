"use client";

import { useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
import { Search, Filter, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { getStatusColor, getPriorityColor, formatDate, timeAgo } from "@/lib/constants";
import type { ComplaintStatus, Category, Priority } from "@/lib/types";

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

export default function MyComplaintsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentUser, complaints } = useApp();
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [sortBy, setSortBy] = useState<"date" | "status">("date");
  const [sortAsc, setSortAsc] = useState(false);

  const myComplaints = useMemo(() => {
    if (!currentUser) return [];
    return complaints.filter((c) => c.studentId === currentUser.id);
  }, [complaints, currentUser]);

  const filteredComplaints = useMemo(() => {
    let result = [...myComplaints];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q) ||
          c.building.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
      );
    }
    if (filterCategory) result = result.filter((c) => c.category === filterCategory);
    if (filterStatus) result = result.filter((c) => c.status === filterStatus);
    return result.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      const diff = sortAsc ? dateA - dateB : dateB - dateA;
      if (sortBy === "date") return diff;
      return 0;
    });
  }, [myComplaints, search, filterCategory, filterStatus, sortBy, sortAsc]);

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
              My Complaints
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Track and manage your campus maintenance requests
            </p>
          </div>
          <Button
            variant="gradient"
            onClick={() => router.push("/dashboard/report")}
            className="gap-2"
          >
            + Report New Issue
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
            <Button
              variant="outline"
              onClick={() => {
                setSortBy(sortBy === "date" ? "status" : "date");
                setSortAsc(!sortAsc);
              }}
              className="gap-2"
            >
              <ArrowUpDown className="h-4 w-4" />
              Sort: {sortBy === "date" ? "Date" : "Status"}
            </Button>
          </div>
        </Card>

        {/* Complaint List */}
        <div className="space-y-3">
          {filteredComplaints.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-sm font-medium text-foreground">No complaints found</p>
              <p className="text-xs text-muted-foreground mt-1">
                Try adjusting your filters or report a new issue.
              </p>
            </Card>
          ) : (
            filteredComplaints.map((c) => (
              <Card key={c.id} className="glass-card p-4">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-semibold text-foreground">
                        {c.title}
                      </h3>
                      {getStatusBadge(c.status)}
                      {getPriorityBadge(c.priority)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {c.description}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground/60">
                      <span>{c.id}</span>
                      <span>·</span>
                      <span>{c.category}</span>
                      <span>·</span>
                      <span>{c.building}</span>
                      <span>·</span>
                      <span>{formatDate(c.createdAt)}</span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.push(`/dashboard/complaints/${c.id}`)}
                    className="text-primary"
                  >
                    View Details
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
