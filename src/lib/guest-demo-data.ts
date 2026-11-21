import type { Complaint, Notification, Profile } from "@/lib/types";

type GuestUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  avatar?: string | null;
  createdAt?: string;
};

function daysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

export function createGuestWorkspace(user: GuestUser) {
  const id = `guest-${user.id}`;
  const name = user.name?.trim() || user.email?.split("@")[0] || "Guest user";
  const email = user.email || "guest@example.com";

  const profile: Profile = {
    id,
    name,
    email,
    role: "student",
    campus: "Guest demo workspace",
    avatar: user.avatar || undefined,
    onboarded: true,
    createdAt: user.createdAt || new Date().toISOString(),
  };

  const complaints: Complaint[] = [
    {
      id: "GUEST-001",
      title: "Lamp needs replacement in demo corridor",
      description:
        "A sample report showing how a student submits an issue. This record belongs only to your guest demo workspace.",
      category: "Electrical",
      building: "Demo corridor",
      floor: "1",
      room: "D101",
      priority: "Medium",
      status: "In Progress",
      studentId: id,
      studentName: name,
      studentEmail: email,
      departmentId: "demo-electrical",
      assignedStaffName: "Demo technician",
      createdAt: daysAgo(2),
      updatedAt: daysAgo(1),
      resolutionNotes: "Replacement part has been arranged.",
      timeline: [
        {
          id: "guest-update-1",
          complaintId: "GUEST-001",
          status: "Reported",
          note: "Sample complaint created for the guest demo.",
          createdAt: daysAgo(2),
          author: name,
          authorRole: "student",
        },
        {
          id: "guest-update-2",
          complaintId: "GUEST-001",
          status: "In Progress",
          note: "Demo technician started the work.",
          createdAt: daysAgo(1),
          author: "Demo technician",
          authorRole: "staff",
        },
      ],
    },
    {
      id: "GUEST-002",
      title: "Library chair needs repair",
      description:
        "Another sample record for exploring filters, timelines, and complaint details without campus data.",
      category: "Furniture",
      building: "Demo library",
      floor: "Ground",
      room: "Reading area",
      priority: "Low",
      status: "Reported",
      studentId: id,
      studentName: name,
      studentEmail: email,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
      timeline: [
        {
          id: "guest-update-3",
          complaintId: "GUEST-002",
          status: "Reported",
          note: "Sample complaint awaiting review.",
          createdAt: daysAgo(1),
          author: name,
          authorRole: "student",
        },
      ],
    },
    {
      id: "GUEST-003",
      title: "Network access issue in demo lab",
      description:
        "A resolved sample issue so the guest dashboard has a complete status range to explore.",
      category: "IT & Network",
      building: "Demo lab",
      floor: "2",
      room: "Lab 2",
      priority: "High",
      status: "Resolved",
      studentId: id,
      studentName: name,
      studentEmail: email,
      departmentId: "demo-it",
      assignedStaffName: "Demo support",
      createdAt: daysAgo(6),
      updatedAt: daysAgo(4),
      resolutionNotes: "Sample connection profile was reset.",
      timeline: [
        {
          id: "guest-update-4",
          complaintId: "GUEST-003",
          status: "Reported",
          note: "Sample network issue reported.",
          createdAt: daysAgo(6),
          author: name,
          authorRole: "student",
        },
        {
          id: "guest-update-5",
          complaintId: "GUEST-003",
          status: "Resolved",
          note: "Sample issue marked resolved.",
          createdAt: daysAgo(4),
          author: "Demo support",
          authorRole: "staff",
        },
      ],
    },
  ];

  const notifications: Notification[] = [
    {
      id: "guest-notif-1",
      type: "task_completed",
      title: "Sample issue resolved",
      message: "GUEST-003 was marked resolved in your guest demo.",
      read: false,
      createdAt: daysAgo(4),
      userId: id,
      complaintId: "GUEST-003",
    },
    {
      id: "guest-notif-2",
      type: "status_changed",
      title: "Sample task started",
      message: "GUEST-001 moved to In Progress.",
      read: true,
      createdAt: daysAgo(1),
      userId: id,
      complaintId: "GUEST-001",
    },
  ];

  return { profile, complaints, notifications };
}
