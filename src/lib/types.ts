export type Role = "student" | "staff" | "admin";

export type ComplaintStatus =
  | "Reported"
  | "Reviewed"
  | "Assigned"
  | "In Progress"
  | "Resolved"
  | "Closed"
  | "Reopened";

export type Priority = "Low" | "Medium" | "High" | "Critical";

export type Category =
  | "Electrical"
  | "Plumbing"
  | "Cleaning"
  | "Furniture"
  | "IT & Network"
  | "Laboratory Equipment"
  | "Classroom Equipment"
  | "Safety"
  | "Other";

export interface Profile {
  id: string;
  name: string;
  rollNumber?: string;
  email: string;
  role: Role;
  avatar?: string;
  department?: string;
  departmentCode?: string;
  academicDepartment?: string;
  batchYear?: number;
  studentSerial?: string;
  campus: string;
  phone?: string;
  phoneCountryCode?: string;
  onboarded?: boolean;
  createdAt: string;
}

export interface NotificationPreferences {
  notificationsEnabled: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  pushNotifications: boolean;
  theme: "dark" | "light";
}

export interface Campus {
  id: string;
  name: string;
  location: string;
  address: string;
  phone: string;
  email: string;
  website: string;
}

export interface Department {
  id: string;
  name: string;
  head: string;
  staffCount: number;
  taskLoad: number;
  completedTasks: number;
  avgResolutionTime: string;
  color: string;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: Category;
  building: string;
  floor: string;
  room: string;
  imageUrl?: string;
  priority: Priority;
  status: ComplaintStatus;
  studentId: string;
  studentName: string;
  studentEmail: string;
  departmentId?: string;
  assignedStaffId?: string;
  assignedStaffName?: string;
  createdAt: string;
  updatedAt: string;
  resolutionNotes?: string;
  rawReport?: string;
  aiConfidence?: number;
  needsTriage?: boolean;
  timeline: ComplaintUpdate[];
}

export interface ComplaintUpdate {
  id: string;
  complaintId: string;
  status: ComplaintStatus;
  note: string;
  createdAt: string;
  author: string;
  authorRole: Role;
}

export interface MaintenanceTask {
  id: string;
  complaintId: string;
  title: string;
  location: string;
  priority: Priority;
  assignedDate: string;
  status: ComplaintStatus;
  staffId: string;
  staffName: string;
  workNotes: string[];
  completionPhoto?: string;
  completedAt?: string;
}

export interface Notification {
  id: string;
  type: "complaint_submitted" | "complaint_assigned" | "status_changed" | "task_completed" | "complaint_reopened";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  userId: string;
  complaintId?: string;
}

export interface AISuggestion {
  category: Category;
  priority: Priority;
  confidence: number;
  reasoning: string;
  duplicateComplaintId?: string;
  recurringIssue?: boolean;
}

export type SuggestionSource = "user" | "ai";

export type SuggestedField<T extends string> = {
  userValue: T | "";
  aiValue: T | "";
  value: T | "";
  source: SuggestionSource;
  confidence: number;
  reason?: string;
  edited?: boolean;
};

export interface QuickReportDraft {
  rawReport: string;
  title: SuggestedField<string>;
  description: SuggestedField<string>;
  category: SuggestedField<Category>;
  priority: SuggestedField<Priority>;
  building: SuggestedField<string>;
  floor: SuggestedField<string>;
  room: SuggestedField<string>;
  needsTriage: boolean;
}

export interface AnalyticsData {
  totalComplaints: number;
  pendingComplaints: number;
  inProgressComplaints: number;
  resolvedComplaints: number;
  avgResolutionTime: string;
  complaintsByCategory: { category: Category; count: number }[];
  complaintsByStatus: { status: ComplaintStatus; count: number }[];
  complaintsByPriority: { priority: Priority; count: number }[];
  complaintsByBuilding: { building: string; count: number }[];
  monthlyTrend: { month: string; complaints: number; resolved: number }[];
  departmentPerformance: { department: string; completed: number; pending: number; avgTime: string }[];
}

export interface AppState {
  currentRole: Role | null;
  currentUserId: string | null;
  profiles: Profile[];
  campuses: Campus[];
  departments: Department[];
  complaints: Complaint[];
  tasks: MaintenanceTask[];
  notifications: Notification[];
  analytics: AnalyticsData;
}