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
import { isAdminAllowlistEmail, isKitswEmail } from "@/lib/kitsw-email";
import { createGuestWorkspace } from "@/lib/guest-demo-data";
import { readCachedTheme, writeCachedTheme } from "@/lib/theme-storage";
import {
  DEFAULT_PREFERENCES,
  loadGuestWorkspace,
  saveGuestWorkspace,
} from "@/lib/guest-storage";
import type {
  AppState,
  Complaint,
  ComplaintStatus,
  Department,
  MaintenanceTask,
  Notification,
  NotificationPreferences,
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
  updateProfile: (id: string, profile: Partial<Profile>) => Promise<void>;
  deleteProfile: (id: string) => void;
  updatePreferences: (prefs: Partial<NotificationPreferences>) => Promise<void>;
  uploadAvatar: (file: File) => Promise<void>;
  currentUser: Profile | null;
  authLoading: boolean;
  isGuest: boolean;
  preferences: NotificationPreferences;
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
  const [preferences, setPreferences] = useState<NotificationPreferences>(
    DEFAULT_PREFERENCES
  );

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

      const isAdminEmail = isAdminAllowlistEmail(user.email);

      if (!isKitswEmail(user.email) && !isAdminEmail) {
        const generated = createGuestWorkspace({
          id: user.id,
          name: user.user_metadata?.full_name ?? user.user_metadata?.name,
          email: user.email,
          avatar: user.user_metadata?.avatar_url ?? user.user_metadata?.picture,
          createdAt: user.created_at,
        });
        const saved = loadGuestWorkspace(user.id);
        const guest = saved ?? {
          profile: generated.profile,
          complaints: generated.complaints,
          tasks: [] as MaintenanceTask[],
          notifications: generated.notifications,
          preferences: DEFAULT_PREFERENCES,
        };

        if (active) {
          setProfiles([guest.profile]);
          setComplaints(guest.complaints);
          setTasks(guest.tasks);
          setNotifications(guest.notifications);
          setPreferences(guest.preferences);
          setCurrentUserId(guest.profile.id);
          setCurrentRole("student");
          setIsGuest(true);
          setAuthLoading(false);
        }
        return;
      }

      setIsGuest(false);

      const { error: ruleError } = await supabase.rpc("apply_email_role_rules");
      const roleSyncOk = !ruleError;
      if (ruleError) console.error("Campus360 role rule sync failed:", ruleError.message);

      const { data: storedProfile } = await supabase
        .from("profiles")
        .select("name, roll_number, avatar_url, phone_country_code, role, campus, phone, department, department_code, academic_department, batch_year, student_serial, onboarded")
        .eq("id", user.id)
        .maybeSingle();

      const { data: storedPreferences } = await supabase
        .from("notification_preferences")
        .select("notifications_enabled, email_notifications, sms_notifications, push_notifications, theme")
        .eq("user_id", user.id)
        .maybeSingle();

      if (storedPreferences) {
        setPreferences({
          notificationsEnabled: storedPreferences.notifications_enabled,
          emailNotifications: storedPreferences.email_notifications,
          smsNotifications: storedPreferences.sms_notifications,
          pushNotifications: storedPreferences.push_notifications,
          theme: storedPreferences.theme === "light" ? "light" : "dark",
        });
      }

      const profile = profileFromAuthUser(user, storedProfile);
      if (isAdminEmail && roleSyncOk) {
        profile.role = "admin";
      }

      if (!storedProfile && !(isAdminEmail && roleSyncOk)) {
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
      if (!preferences.notificationsEnabled) return;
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
    [preferences.notificationsEnabled]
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

  const persistGuestWorkspace = useCallback(() => {
    if (!isGuest || !currentUser) return;
    saveGuestWorkspace(currentUser.id, {
      profile: currentUser,
      complaints,
      tasks,
      notifications,
      preferences,
    });
  }, [complaints, currentUser, isGuest, notifications, preferences, tasks]);

  useEffect(() => {
    persistGuestWorkspace();
  }, [persistGuestWorkspace]);

  useEffect(() => {
    if (authLoading) return;

    if (!currentUser) {
      document.documentElement.classList.toggle("dark", true);
      return;
    }

    const isLocalDemo = /^(student|staff|admin|guest)-/.test(currentUser.id);
    const cachedTheme = isLocalDemo ? readCachedTheme(currentUser.id) : null;
    const theme = isLocalDemo ? (cachedTheme ?? "dark") : preferences.theme;

    if (theme !== preferences.theme) {
      setPreferences((previous) => ({ ...previous, theme }));
      return;
    }

    document.documentElement.classList.toggle("dark", theme === "dark");
    writeCachedTheme(currentUser.id, theme);
  }, [authLoading, currentUser, preferences.theme]);

  const updateProfile = useCallback(
    async (id: string, profile: Partial<Profile>) => {
      setProfiles((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...profile } : p))
      );

      if (id.startsWith("guest-") || id.startsWith("student-") || id.startsWith("staff-") || id.startsWith("admin-")) {
        return;
      }

      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) return;

      const dbUpdate: Record<string, string> = {};
      if (profile.name !== undefined) dbUpdate.name = profile.name;
      if (profile.avatar !== undefined) dbUpdate.avatar_url = profile.avatar;
      if (profile.phone !== undefined) dbUpdate.phone = profile.phone;
      if (profile.phoneCountryCode !== undefined) {
        dbUpdate.phone_country_code = profile.phoneCountryCode;
      }

      if (Object.keys(dbUpdate).length === 0) return;
      const { error } = await supabase
        .from("profiles")
        .update({ ...dbUpdate, updated_at: new Date().toISOString() })
        .eq("id", id);

      if (error) console.error("Campus360 profile update failed:", error.message);
    },
    []
  );

  const updatePreferences = useCallback(
    async (prefs: Partial<NotificationPreferences>) => {
      const next = { ...preferences, ...prefs };
      setPreferences(next);

      if (
        !currentUser ||
        currentUser.id.startsWith("guest-") ||
        currentUser.id.startsWith("student-") ||
        currentUser.id.startsWith("staff-") ||
        currentUser.id.startsWith("admin-")
      ) {
        return;
      }

      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) return;

      const { error } = await supabase.from("notification_preferences").upsert(
        {
          user_id: sessionData.session.user.id,
          notifications_enabled: next.notificationsEnabled,
          email_notifications: next.emailNotifications,
          sms_notifications: next.smsNotifications,
          push_notifications: next.pushNotifications,
          theme: next.theme,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

      if (error) console.error("Campus360 preferences update failed:", error.message);
    },
    [currentUser, preferences]
  );

  const uploadAvatar = useCallback(
    async (file: File) => {
      if (!currentUser) return;

      const isLocalUser =
        currentUser.id.startsWith("guest-") ||
        currentUser.id.startsWith("student-") ||
        currentUser.id.startsWith("staff-") ||
        currentUser.id.startsWith("admin-");

      if (isLocalUser) {
        const reader = new FileReader();
        const dataUrl = await new Promise<string>((resolve) => {
          reader.onload = () => resolve(String(reader.result));
          reader.readAsDataURL(file);
        });
        await updateProfile(currentUser.id, { avatar: dataUrl });
        return;
      }

      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${currentUser.id}/${Date.now()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true });

      if (uploadError) {
        console.error("Campus360 avatar upload failed:", uploadError.message);
        return;
      }

      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      await updateProfile(currentUser.id, { avatar: data.publicUrl });
    },
    [currentUser, updateProfile]
  );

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
    preferences,
    updatePreferences,
    uploadAvatar,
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
