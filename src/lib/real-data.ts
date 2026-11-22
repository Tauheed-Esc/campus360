import { supabase } from "@/integrations/supabase/client";
import type {
  Category,
  Complaint,
  ComplaintStatus,
  ComplaintUpdate,
  Department,
  MaintenanceTask,
  Notification,
  Priority,
  Profile,
  Role,
} from "@/lib/types";

type ComplaintRow = {
  id: string;
  title: string;
  description: string;
  category: string;
  building: string;
  floor: string;
  room: string;
  image_url: string | null;
  priority: string;
  status: string;
  student_id: string;
  student_name: string;
  student_email: string;
  department_id: string | null;
  assigned_staff_id: string | null;
  assigned_staff_name: string | null;
  raw_report: string | null;
  ai_confidence: number | null;
  needs_triage: boolean | null;
  resolution_notes: string | null;
  created_at: string;
  updated_at: string;
};

type ComplaintUpdateRow = {
  id: string;
  complaint_id: string;
  status: string;
  note: string;
  created_at: string;
  author: string;
  author_role: string;
};

type TaskRow = {
  id: string;
  complaint_id: string;
  title: string;
  location: string;
  priority: string;
  assigned_date: string;
  status: string;
  staff_id: string;
  staff_name: string;
  work_notes: unknown;
  completion_photo: string | null;
  completed_at: string | null;
};

type NotificationRow = {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  user_id: string;
  complaint_id: string | null;
};

type DepartmentRow = {
  id: string;
  name: string;
  head: string;
  staff_count: number;
  task_load: number;
  completed_tasks: number;
  avg_resolution_time: string;
  color: string;
};

type ProfileRow = {
  id: string;
  name: string;
  role: string;
  campus: string;
  phone: string | null;
  department: string | null;
  department_code: string | null;
  academic_department: string | null;
  batch_year: number | null;
  student_serial: string | null;
  roll_number: string | null;
  avatar_url: string | null;
  phone_country_code: string | null;
  onboarded: boolean | null;
  created_at?: string | null;
};

function text(value: string | null | undefined): string {
  return value ?? "";
}

function optionalText(value: string | null | undefined): string | undefined {
  return value ?? undefined;
}

function mapUpdate(row: ComplaintUpdateRow): ComplaintUpdate {
  return {
    id: row.id,
    complaintId: row.complaint_id,
    status: row.status as ComplaintStatus,
    note: row.note,
    createdAt: row.created_at,
    author: row.author,
    authorRole: row.author_role as Role,
  };
}

function mapComplaint(
  row: ComplaintRow,
  timeline: ComplaintUpdate[] = []
): Complaint {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category as Category,
    building: text(row.building),
    floor: text(row.floor),
    room: text(row.room),
    imageUrl: optionalText(row.image_url),
    priority: row.priority as Priority,
    status: row.status as ComplaintStatus,
    studentId: row.student_id,
    studentName: row.student_name,
    studentEmail: row.student_email,
    departmentId: optionalText(row.department_id),
    assignedStaffId: optionalText(row.assigned_staff_id),
    assignedStaffName: optionalText(row.assigned_staff_name),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    resolutionNotes: optionalText(row.resolution_notes),
    rawReport: optionalText(row.raw_report),
    aiConfidence: row.ai_confidence ?? undefined,
    needsTriage: row.needs_triage ?? undefined,
    timeline: [...timeline].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    ),
  };
}

function mapTask(row: TaskRow): MaintenanceTask {
  return {
    id: row.id,
    complaintId: row.complaint_id,
    title: row.title,
    location: row.location,
    priority: row.priority as Priority,
    assignedDate: row.assigned_date,
    status: row.status as ComplaintStatus,
    staffId: row.staff_id,
    staffName: row.staff_name,
    workNotes: Array.isArray(row.work_notes)
      ? row.work_notes.map((note) => String(note))
      : [],
    completionPhoto: optionalText(row.completion_photo),
    completedAt: optionalText(row.completed_at),
  };
}

function mapNotification(row: NotificationRow): Notification {
  return {
    id: row.id,
    type: row.type as Notification["type"],
    title: row.title,
    message: row.message,
    read: row.read,
    createdAt: row.created_at,
    userId: row.user_id,
    complaintId: optionalText(row.complaint_id),
  };
}

function mapDepartment(row: DepartmentRow): Department {
  return {
    id: row.id,
    name: row.name,
    head: row.head,
    staffCount: row.staff_count,
    taskLoad: row.task_load,
    completedTasks: row.completed_tasks,
    avgResolutionTime: row.avg_resolution_time,
    color: row.color,
  };
}

function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    name: row.name,
    email: "",
    role: row.role as Role,
    campus: row.campus,
    phone: optionalText(row.phone),
    phoneCountryCode: optionalText(row.phone_country_code),
    department: optionalText(row.department),
    departmentCode: optionalText(row.department_code),
    academicDepartment: optionalText(row.academic_department),
    batchYear: row.batch_year ?? undefined,
    studentSerial: optionalText(row.student_serial),
    rollNumber: optionalText(row.roll_number),
    avatar: optionalText(row.avatar_url),
    onboarded: row.onboarded ?? false,
    createdAt: row.created_at ?? new Date().toISOString(),
  };
}

function complaintToRow(complaint: Complaint) {
  return {
    id: complaint.id,
    title: complaint.title,
    description: complaint.description,
    category: complaint.category,
    building: complaint.building,
    floor: complaint.floor,
    room: complaint.room,
    image_url: complaint.imageUrl ?? null,
    priority: complaint.priority,
    status: complaint.status,
    student_id: complaint.studentId,
    student_name: complaint.studentName,
    student_email: complaint.studentEmail,
    department_id: complaint.departmentId ?? null,
    assigned_staff_id: complaint.assignedStaffId ?? null,
    assigned_staff_name: complaint.assignedStaffName ?? null,
    raw_report: complaint.rawReport ?? null,
    ai_confidence: complaint.aiConfidence ?? null,
    needs_triage: complaint.needsTriage ?? false,
    resolution_notes: complaint.resolutionNotes ?? null,
    created_at: complaint.createdAt,
    updated_at: complaint.updatedAt,
  };
}

function updateToRow(update: ComplaintUpdate) {
  return {
    id: update.id,
    complaint_id: update.complaintId,
    status: update.status,
    note: update.note,
    created_at: update.createdAt,
    author: update.author,
    author_role: update.authorRole,
  };
}

function taskToRow(task: MaintenanceTask) {
  return {
    id: task.id,
    complaint_id: task.complaintId,
    title: task.title,
    location: task.location,
    priority: task.priority,
    assigned_date: task.assignedDate,
    status: task.status,
    staff_id: task.staffId,
    staff_name: task.staffName,
    work_notes: task.workNotes,
    completion_photo: task.completionPhoto ?? null,
    completed_at: task.completedAt ?? null,
  };
}

function notificationToRow(notification: Notification) {
  return {
    id: notification.id,
    type: notification.type,
    title: notification.title,
    message: notification.message,
    read: notification.read,
    created_at: notification.createdAt,
    user_id: notification.userId,
    complaint_id: notification.complaintId ?? null,
  };
}

function departmentToRow(department: Department) {
  return {
    id: department.id,
    name: department.name,
    head: department.head,
    staff_count: department.staffCount,
    task_load: department.taskLoad,
    completed_tasks: department.completedTasks,
    avg_resolution_time: department.avgResolutionTime,
    color: department.color,
  };
}

export async function loadRealWorkspace(): Promise<{
  complaints: Complaint[];
  tasks: MaintenanceTask[];
  notifications: Notification[];
  departments: Department[];
  profiles: Profile[];
}> {
  const [complaintsRes, updatesRes, tasksRes, notificationsRes, departmentsRes, profilesRes] =
    await Promise.all([
      supabase.from("complaints").select("*").order("created_at", { ascending: false }),
      supabase.from("complaint_updates").select("*").order("created_at", { ascending: true }),
      supabase.from("maintenance_tasks").select("*").order("assigned_date", { ascending: false }),
      supabase.from("notifications").select("*").order("created_at", { ascending: false }),
      supabase.from("departments").select("*").order("name", { ascending: true }),
      supabase.from("profiles").select("*").order("name", { ascending: true }),
    ]);

  const error =
    complaintsRes.error ||
    updatesRes.error ||
    tasksRes.error ||
    notificationsRes.error ||
    departmentsRes.error ||
    profilesRes.error;
  if (error) throw error;

  const updatesByComplaint = new Map<string, ComplaintUpdate[]>();
  ((updatesRes.data ?? []) as ComplaintUpdateRow[]).forEach((row) => {
    const updates = updatesByComplaint.get(row.complaint_id) ?? [];
    updates.push(mapUpdate(row));
    updatesByComplaint.set(row.complaint_id, updates);
  });

  const complaints = ((complaintsRes.data ?? []) as ComplaintRow[]).map((row) =>
    mapComplaint(row, updatesByComplaint.get(row.id) ?? [])
  );

  return {
    complaints,
    tasks: ((tasksRes.data ?? []) as TaskRow[]).map(mapTask),
    notifications: ((notificationsRes.data ?? []) as NotificationRow[]).map(mapNotification),
    departments: ((departmentsRes.data ?? []) as DepartmentRow[]).map(mapDepartment),
    profiles: ((profilesRes.data ?? []) as ProfileRow[]).map(mapProfile),
  };
}

export async function persistComplaint(complaint: Complaint): Promise<void> {
  const { error: complaintError } = await supabase
    .from("complaints")
    .upsert(complaintToRow(complaint), { onConflict: "id" });
  if (complaintError) throw complaintError;

  if (complaint.timeline.length === 0) return;
  const { error: updatesError } = await supabase
    .from("complaint_updates")
    .upsert(complaint.timeline.map(updateToRow), { onConflict: "id" });
  if (updatesError) throw updatesError;
}

export async function persistTask(task: MaintenanceTask): Promise<void> {
  const { error } = await supabase
    .from("maintenance_tasks")
    .upsert(taskToRow(task), { onConflict: "id" });
  if (error) throw error;
}

export async function persistNotification(notification: Notification): Promise<void> {
  const { error } = await supabase
    .from("notifications")
    .upsert(notificationToRow(notification), { onConflict: "id" });
  if (error) throw error;
}

export async function persistDepartment(department: Department): Promise<void> {
  const { error } = await supabase
    .from("departments")
    .upsert(departmentToRow(department), { onConflict: "id" });
  if (error) throw error;
}

export async function deleteDepartmentRecord(id: string): Promise<void> {
  const { error } = await supabase.from("departments").delete().eq("id", id);
  if (error) throw error;
}
