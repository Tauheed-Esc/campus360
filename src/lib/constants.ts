import type { Category, ComplaintStatus, Priority } from "./types";

export const CATEGORIES: Category[] = [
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

export const STATUSES: ComplaintStatus[] = [
  "Reported",
  "Reviewed",
  "Assigned",
  "In Progress",
  "Resolved",
  "Closed",
  "Reopened",
];

export const PRIORITIES: Priority[] = ["Low", "Medium", "High", "Critical"];

export const BUILDINGS = [
  "Academic Block A",
  "Academic Block B",
  "Central Library",
  "Main Canteen",
  "Boys Hostel",
  "Girls Hostel",
  "Sports Complex",
  "Administrative Building",
  "Computer Science Block",
  "Science Complex",
  "Auditorium",
  "Engineering Workshop",
];

export const FLOORS = [
  "Ground",
  "1",
  "2",
  "3",
  "4",
  "5",
  "Basement",
  "Terrace",
];

export const STATUS_COLORS: Record<ComplaintStatus, string> = {
  Reported: "#7865FF",
  Reviewed: "#00D4FF",
  Assigned: "#AA5CDB",
  "In Progress": "#FFB84D",
  Resolved: "#22C98B",
  Closed: "#929BB5",
  Reopened: "#FF647C",
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  Low: "#929BB5",
  Medium: "#00D4FF",
  High: "#FFB84D",
  Critical: "#FF647C",
};

export const STATUS_STEPS: ComplaintStatus[] = [
  "Reported",
  "Reviewed",
  "Assigned",
  "In Progress",
  "Resolved",
  "Closed",
];

export function getStatusColor(status: ComplaintStatus): string {
  return STATUS_COLORS[status] || "#929BB5";
}

export function getPriorityColor(priority: Priority): string {
  return PRIORITY_COLORS[priority] || "#929BB5";
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function timeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateString);
}

export function generateComplaintId(existingIds: string[]): string {
  const year = new Date().getFullYear();
  let maxNum = 0;
  existingIds.forEach((id) => {
    const match = id.match(/COMP-\d{4}-(\d+)/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  });
  return `COMP-${year}-${String(maxNum + 1).padStart(3, "0")}`;
}

export function generateTaskId(existingIds: string[]): string {
  let maxNum = 0;
  existingIds.forEach((id) => {
    const match = id.match(/TASK-(\d+)/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  });
  return `TASK-${String(maxNum + 1).padStart(3, "0")}`;
}
