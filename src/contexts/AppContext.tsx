"use client";

import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  useCallback,
  useEffect,
} from "react";
import { supabase } from "@/integrations/supabase/client";
import { profileFromAuthUser } from "@/lib/auth-profile";
import { isKitswEmail } from "@/lib/kitsw-email";
import { createGuestWorkspace } from "@/lib/guest-demo-data";
import type {
  AppState,
  Complaint,
  ComplaintStatus,
  Department,
  MaintenanceTask,
  Notification,
  Profile,
  Role,
} from "@/lib/types";
import {
  demoProfiles,
  demoDepartments,
  demoComplaints,
  demoTasks,
  demoNotifications,
} from "@/lib/demo-data";

interface AppContextValue extends AppState {
  setCurrentRole: (role: Role | null) => void;
  setCurrentUserId: (id: string | null) => void;
  addComplaint: (complaint: Complaint) => void;
  updateComplaintStatus: (
    id: string,
    status: ComplaintStatus,
    note?: string,
    author?: string,
    authorRole?: Role
  ) => void;
  addNotification: (
    notification: Omit<Notification, "id" | "read" | "createdAt"> &
      Partial<Pick<Notification, "read" | "createdAt">>
  ) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addTask: (task: MaintenanceTask) => void;
  updateTaskStatus: (id: string, status: ComplaintStatus) => void;
  addWorkNote: (taskId: string, note: string) => void;
  assignComplaint: (
    id: string,
    departmentId: string,
    staffId: string,
    staffName: string
  ) => void;
  updateComplaintPriority: (id: string, priority: Complaint["priority"]) => void;
  addDepartment: (dept: Department) => void;
  updateDepartment: (id: string, dept: Partial<Department>) => void;
  deleteDepartment: (id: string) => void;
  addProfile: (profile: Profile) => void;
  updateProfile: (id: string, profile: Partial<Profile>) => void;
  deleteProfile: (id: string) => void;
  currentUser: Profile | null;
  authLoading: boolean;
  isGuest: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [profiles, setProfiles] = useState<Profile[]>(demoProfiles);
  const [departments, setDepartments] = useState<Department[]>(demoDepartments);
  const [complaints, setComplaints] = useState<Complaint[]>(demoComplaints);
  const [tasks, setTasks] = useState<MaintenanceTask[]>(demoTasks);
  const [notifications, setNotifications] =
    useState<Notification[]>(demoNotifications);
  const [currentRole, setCurrentRole] = useState<Role | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);

  const updateCurrentRole = useCallback((role: Role | null) => {
    setCurrentRole(role);
    setIsGuest(false);
    setAuthLoading(false);
  }, []);

  const currentUser = useMemo(
    () => profiles.find((p) => p.id === currentUserId) ?? null,
    [profiles, currentUserId]
  );

  useEffect(() => {
    let active = true;

    const loadSessionProfile = async (user: import("@supabase/supabase-js").User | null) => {
      if (!user) {
        if (active) {
          setCurrentRole(null);
          setCurrentUserId(null);
          setIsGuest(false);
          setAuthLoading(false);
        }
        return;
      }

      if (!isKitswEmail(user.email)) {
        const guest = createGuestWorkspace({
          id: user.id,
          name: user.user_metadata?.full_name ?? user.user_metadata?.name,
          email: user.email,
          avatar: user.user_metadata?.avatar_url ?? user.user_metadata?.picture,
          createdAt: user.created_at,
        });

        if (active) {
          setProfiles([guest.profile]);
          setComplaints(guest.complaints);
          setTasks([]);
          setNotifications(guest.notifications);
          setCurrentUserId(guest.profile.id);
          setCurrentRole("student");
          setIsGuest(true);
          setAuthLoading(false);
        }
        return;
      }

      setIsGuest(false);

      const { error: ruleError } = await supabase.rpc("apply_email_role_rules");
      if (ruleError) console.error("Campus360 role rule sync failed:", ruleError.message);

      const { data: storedProfile } = await supabase
        .from("profiles")
        .select("name, role, campus, phone, department, department_code, academic_department, batch_year, student_serial, onboarded")
        .eq("id", user.id)
        .maybeSingle();

      const profile = profileFromAuthUser(user, storedProfile);
      if (!storedProfile) {
        const { error } = await supabase.from("profiles").insert({
          id: user.id,
          name: profile.name,
          campus: profile.campus,
        });
        if (error) console.error("Campus360 profile setup failed:", error.message);
      }

      if (active) {
        setProfiles((prev) => [profile, ...prev.filter((item) => item.id !== profile.id)]);
        setCurrentUserId(profile.id);
        setCurrentRole(profile.role);
        setAuthLoading(false);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      void loadSessionProfile(data.session?.user ?? null);
    }).catch(() => {
      if (active) setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) setAuthLoading(true);
      void loadSessionProfile(session?.user ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const analytics = useMemo(() => {
    const totalComplaints = complaints.length;
    const pendingComplaints = complaints.filter(
      (c) =>
        c.status === "Reported" ||
        c.status === "Reviewed" ||
        c.status === "Assigned"
    ).length;
    const inProgressComplaints = complaints.filter(
      (c) => c.status === "In Progress"
    ).length;
    const resolvedComplaints = complaints.filter(
      (c) => c.status === "Resolved" || c.status === "Closed"
    ).length;

    const complaintsByCategory = departments.map((dept) => ({
      category: dept.name as Complaint["category"],
      count: complaints.filter((c) => c.category === dept.name).length,
    }));

    const complaintsByStatus = [
      { status: "Reported" as ComplaintStatus, count: complaints.filter((c) => c.status === "Reported").length },
      { status: "Reviewed" as ComplaintStatus, count: complaints.filter((c) => c.status === "Reviewed").length },
      { status: "Assigned" as ComplaintStatus, count: complaints.filter((c) => c.status === "Assigned").length },
      { status: "In Progress" as ComplaintStatus, count: complaints.filter((c) => c.status === "In Progress").length },
      { status: "Resolved" as ComplaintStatus, count: complaints.filter((c) => c.status === "Resolved").length },
      { status: "Closed" as ComplaintStatus, count: complaints.filter((c) => c.status === "Closed").length },
    ];

    const complaintsByPriority = [
      { priority: "Low" as const, count: complaints.filter((c) => c.priority === "Low").length },
      { priority: "Medium" as const, count: complaints.filter((c) => c.priority === "Medium").length },
      { priority: "High" as const, count: complaints.filter((c) => c.priority === "High").length },
      { priority: "Critical" as const, count: complaints.filter((c) => c.priority === "Critical").length },
    ];

    const complaintsByBuilding = [
      { building: "Academic Block A", count: complaints.filter((c) => c.building === "Academic Block A").length },
      { building: "Academic Block B", count: complaints.filter((c) => c.building === "Academic Block B").length },
      { building: "Boys Hostel", count: complaints.filter((c) => c.building === "Boys Hostel").length },
      { building: "Central Library", count: complaints.filter((c) => c.building === "Central Library").length },
      { building: "Computer Science Block", count: complaints.filter((c) => c.building === "Computer Science Block").length },
      { building: "Science Complex", count: complaints.filter((c) => c.building === "Science Complex").length },
      { building: "Administrative Building", count: complaints.filter((c) => c.building === "Administrative Building").length },
      { building: "Main Canteen", count: complaints.filter((c) => c.building === "Main Canteen").length },
    ];

    return {
      totalComplaints,
      pendingComplaints,
      inProgressComplaints,
      resolvedComplaints,
      avgResolutionTime: "3.2 days",
      complaintsByCategory,
      complaintsByStatus,
      complaintsByPriority,
      complaintsByBuilding,
      monthlyTrend: [
        { month: "Nov 2024", complaints: 15, resolved: 12 },
        { month: "Dec 2024", complaints: 35, resolved: 22 },
        { month: "Jan 2025", complaints: 12, resolved: 10 },
        { month: "Feb 2025", complaints: 18, resolved: 15 },
      ],
      departmentPerformance: departments.map((d) => ({
        department: d.name,
        completed: d.completedTasks,
        pending: d.taskLoad,
        avgTime: d.avgResolutionTime,
      })),
    };
  }, [complaints, departments]);

  const addComplaint = useCallback((complaint: Complaint) => {
    setComplaints((prev) => [...prev, complaint]);
  }, []);

  const updateComplaintStatus = useCallback(
    (
      id: string,
      status: ComplaintStatus,
      note?: string,
      author?: string,
      authorRole?: Role
    ) => {
      setComplaints((prev) =>
        prev.map((c) => {
          if (c.id === id) {
            const update = {
              id: `update-${Date.now()}`,
              complaintId: id,
              status,
              note: note || `Status changed to ${status}`,
              createdAt: new Date().toISOString(),
              author: author || "System",
              authorRole: authorRole || "admin",
            };
            return {
              ...c,
              status,
              updatedAt: new Date().toISOString(),
              timeline: [...c.timeline, update],
              ...(note ? { resolutionNotes: note } : {}),
            };
          }
          return c;
        })
      );
    },
    []
  );

  const addNotification = useCallback(
    (
      notification: Omit<Notification, "id" | "read" | "createdAt"> &
        Partial<Pick<Notification, "read" | "createdAt">>
    ) => {
      setNotifications((prev) => [
        {
          ...notification,
          id: `notif-${Date.now()}`,
          read: notification.read ?? false,
          createdAt: notification.createdAt ?? new Date().toISOString(),
        },
        ...prev,
      ]);
    },
    []
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const addTask = useCallback((task: MaintenanceTask) => {
    setTasks((prev) => [...prev, task]);
  }, []);

  const updateTaskStatus = useCallback((id: string, status: ComplaintStatus) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status } : t))
    );
  }, []);

  const addWorkNote = useCallback((taskId: string, note: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, workNotes: [...t.workNotes, note] }
          : t
      )
    );
  }, []);

  const assignComplaint = useCallback(
    (id: string, departmentId: string, staffId: string, staffName: string) => {
      setComplaints((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                departmentId,
                assignedStaffId: staffId,
                assignedStaffName: staffName,
                status: "Assigned",
                updatedAt: new Date().toISOString(),
                timeline: [
                  ...c.timeline,
                  {
                    id: `update-${Date.now()}`,
                    complaintId: id,
                    status: "Assigned",
                    note: `Assigned to ${staffName}`,
                    createdAt: new Date().toISOString(),
                    author: "Admin User",
                    authorRole: "admin",
                  },
                ],
              }
            : c
        )
      );
    },
    []
  );

  const updateComplaintPriority = useCallback(
    (id: string, priority: Complaint["priority"]) => {
      setComplaints((prev) =>
        prev.map((c) =>
          c.id === id
            ? { ...c, priority, updatedAt: new Date().toISOString() }
            : c
        )
      );
    },
    []
  );

  const addDepartment = useCallback((dept: Department) => {
    setDepartments((prev) => [...prev, dept]);
  }, []);

  const updateDepartment = useCallback(
    (id: string, dept: Partial<Department>) => {
      setDepartments((prev) =>
        prev.map((d) => (d.id === id ? { ...d, ...dept } : d))
      );
    },
    []
  );

  const deleteDepartment = useCallback((id: string) => {
    setDepartments((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const addProfile = useCallback((profile: Profile) => {
    setProfiles((prev) => [...prev, profile]);
  }, []);

  const updateProfile = useCallback((id: string, profile: Partial<Profile>) => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...profile } : p))
    );
  }, []);

  const deleteProfile = useCallback((id: string) => {
    setProfiles((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const value: AppContextValue = {
    currentRole,
    currentUserId,
    profiles,
    campuses: [
      {
        id: "1",
        name: "KITSW Main Campus",
        location: "Warangal, Telangana",
        address: "Kakatiya Institute of Technology and Science, Warangal",
        phone: "+91-870-2345678",
        email: "admin@kitw.ac.in",
        website: "https://kitw.ac.in",
      },
    ],
    departments,
    complaints,
    tasks,
    notifications,
    analytics,
    setCurrentRole: updateCurrentRole,
    setCurrentUserId,
    addComplaint,
    updateComplaintStatus,
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
    addTask,
    updateTaskStatus,
    addWorkNote,
    assignComplaint,
    updateComplaintPriority,
    addDepartment,
    updateDepartment,
    deleteDepartment,
    addProfile,
    updateProfile,
    deleteProfile,
    currentUser,
    authLoading,
    isGuest,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
