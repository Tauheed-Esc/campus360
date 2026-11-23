"use client";

import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { supabase } from "@/integrations/supabase/client";
import { profileFromAuthUser } from "@/lib/auth-profile";
import { isAdminAllowlistEmail, isKitswEmail } from "@/lib/kitsw-email";
import { createGuestWorkspace } from "@/lib/guest-demo-data";
import { readCachedTheme, writeCachedTheme } from "@/lib/theme-storage";
import {
  DEFAULT_USER_SETTINGS,
  loadLocalSettings,
  normalizeSettings,
  saveLocalSettings,
  type UserSettings,
} from "@/lib/settings";
import { createLocalId } from "@/lib/utils";
import {
  deleteDepartmentRecord,
  loadRealWorkspace,
  persistComplaint,
  persistDepartment,
  persistNotification,
  persistTask,
} from "@/lib/real-data";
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
  saveComplaintManagement: (
    id: string,
    changes: {
      departmentId?: string;
      assignedStaffId?: string;
      assignedStaffName?: string;
      status?: ComplaintStatus;
      priority?: Complaint["priority"];
      note?: string;
    }
  ) => void;
  addDepartment: (dept: Department) => void;
  updateDepartment: (id: string, dept: Partial<Department>) => void;
  deleteDepartment: (id: string) => void;
  addProfile: (profile: Profile) => void;
  updateProfile: (id: string, profile: Partial<Profile>) => Promise<void>;
  deleteProfile: (id: string) => void;
  updatePreferences: (prefs: Partial<NotificationPreferences>) => Promise<void>;
  updateSettings: (changes: Partial<UserSettings>) => Promise<void>;
  uploadAvatar: (file: File) => Promise<void>;
  refreshWorkspace: () => Promise<void>;
  currentUser: Profile | null;
  authLoading: boolean;
  isGuest: boolean;
  preferences: NotificationPreferences;
  settings: UserSettings;
}

const AppContext = createContext<AppContextValue | null>(null);

function isLocalAccountId(id: string | null | undefined) {
  return Boolean(id && /^(student|staff|admin|guest)-/.test(id));
}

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
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_USER_SETTINGS);
  const demoSessionRef = useRef(false);

  const updateCurrentRole = useCallback((role: Role | null) => {
    demoSessionRef.current = Boolean(role);
    setCurrentRole(role);
    setIsGuest(false);
    if (!role) setSettings(DEFAULT_USER_SETTINGS);
    setAuthLoading(false);
  }, []);

  const currentUser = useMemo(
    () => profiles.find((p) => p.id === currentUserId) ?? null,
    [profiles, currentUserId]
  );

  const runPersist = useCallback(
    (operation: () => Promise<void>) => {
      if (isGuest || isLocalAccountId(currentUserId)) return;
      void operation().catch(() => undefined);
    },
    [currentUserId, isGuest]
  );

  const refreshWorkspace = useCallback(async () => {
    if (isGuest || isLocalAccountId(currentUserId)) return;

    try {
      const workspace = await loadRealWorkspace();
      setComplaints(workspace.complaints);
      setTasks(workspace.tasks);
      setNotifications(workspace.notifications);
      setDepartments(workspace.departments);
      setProfiles((previous) => {
        const current = previous.find((item) => item.id === currentUserId);
        const next = workspace.profiles.some((item) => item.id === currentUserId)
          ? workspace.profiles.map((item) =>
              item.id === currentUserId
                ? {
                    ...item,
                    email: item.email || current?.email || "",
                    avatar: item.avatar || current?.avatar,
                  }
                : item
            )
          : [...(current ? [current] : []), ...workspace.profiles];
        return next;
      });
    } catch {
      // Keep the current in-memory workspace if a refresh fails.
    }
  }, [currentUserId, isGuest]);

  useEffect(() => {
    if (!settings.autoRefresh || isGuest || isLocalAccountId(currentUserId)) return;

    const reload = () => void refreshWorkspace();
    const onVisibility = () => {
      if (document.visibilityState === "visible") reload();
    };

    window.addEventListener("focus", reload);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("focus", reload);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [currentUserId, isGuest, refreshWorkspace, settings.autoRefresh]);

  useEffect(() => {
    let active = true;

    const loadSessionProfile = async (user: import("@supabase/supabase-js").User | null) => {
      if (!user) {
        if (demoSessionRef.current) return;
        if (active) {
          setCurrentRole(null);
          setCurrentUserId(null);
          setIsGuest(false);
          setSettings(DEFAULT_USER_SETTINGS);
          setAuthLoading(false);
        }
        return;
      }

      demoSessionRef.current = false;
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
          setSettings(loadLocalSettings(guest.profile.id));
          setCurrentUserId(guest.profile.id);
          setCurrentRole("student");
          setIsGuest(true);
          setAuthLoading(false);
        }
        return;
      }

      setIsGuest(false);

      // Roles are synced server-side by the auth trigger; the client only reads the stored role.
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

      const { data: storedSettings } = await supabase
        .from("user_settings")
        .select("settings")
        .eq("user_id", user.id)
        .maybeSingle();

      setSettings(
        storedSettings
          ? normalizeSettings(storedSettings.settings as Partial<UserSettings>)
          : DEFAULT_USER_SETTINGS
      );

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

      if (!storedProfile) {
        const { error } = await supabase.from("profiles").insert({
          id: user.id,
          name: profile.name,
          campus: profile.campus,
        });
        if (error) console.error("Campus360 profile setup failed:", error.message);
      }

      let workspaceProfiles: Profile[] = [profile];
      try {
        const workspace = await loadRealWorkspace();
        workspaceProfiles = workspace.profiles.some((item) => item.id === profile.id)
          ? workspace.profiles.map((item) =>
              item.id === profile.id
                ? { ...item, email: user.email ?? item.email, avatar: item.avatar || profile.avatar }
                : item
            )
          : [profile, ...workspace.profiles];

        if (active) {
          setComplaints(workspace.complaints);
          setTasks(workspace.tasks);
          setNotifications(workspace.notifications);
          setDepartments(workspace.departments);
        }
      } catch {
        if (active) {
          setComplaints([]);
          setTasks([]);
          setNotifications([]);
          setDepartments([]);
        }
      }

      if (active) {
        setProfiles(workspaceProfiles);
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
    const resolvedList = complaints.filter(
      (c) => c.status === "Resolved" || c.status === "Closed"
    );
    const resolvedComplaints = resolvedList.length;

    const avgResolutionHours = resolvedList.length
      ? Math.round(
          resolvedList.reduce((sum, complaint) => {
            const created = new Date(complaint.createdAt).getTime();
            const updated = new Date(complaint.updatedAt).getTime();
            return sum + Math.max(0, updated - created) / (1000 * 60 * 60);
          }, 0) / resolvedList.length
        )
      : 0;
    const avgResolutionTime = resolvedList.length
      ? `${(avgResolutionHours / 24).toFixed(1)} days`
      : "0 days";

    const monthlyMap = new Map<string, { month: string; complaints: number; resolved: number }>();
    complaints.forEach((complaint) => {
      const label = new Date(complaint.createdAt).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      });
      const entry = monthlyMap.get(label) ?? { month: label, complaints: 0, resolved: 0 };
      entry.complaints += 1;
      if (complaint.status === "Resolved" || complaint.status === "Closed") {
        entry.resolved += 1;
      }
      monthlyMap.set(label, entry);
    });
    const monthlyTrend = Array.from(monthlyMap.values()).sort(
      (a, b) => new Date(a.month).getTime() - new Date(b.month).getTime()
    );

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
      avgResolutionTime,
      complaintsByCategory,
      complaintsByStatus,
      complaintsByPriority,
      complaintsByBuilding,
      monthlyTrend,
      departmentPerformance: departments.map((d) => ({
        department: d.name,
        completed: d.completedTasks,
        pending: d.taskLoad,
        avgTime: d.avgResolutionTime,
      })),
    };
  }, [complaints, departments]);

  const addComplaint = useCallback(
    (complaint: Complaint) => {
      setComplaints((prev) => [...prev, complaint]);
      runPersist(() => persistComplaint(complaint));
    },
    [runPersist]
  );

  const updateComplaintStatus = useCallback(
    (
      id: string,
      status: ComplaintStatus,
      note?: string,
      author?: string,
      authorRole?: Role
    ) => {
      const existing = complaints.find((c) => c.id === id);
      if (!existing) return;

      const update = {
        id: createLocalId("update"),
        complaintId: id,
        status,
        note: note || `Status changed to ${status}`,
        createdAt: new Date().toISOString(),
        author: author || "System",
        authorRole: authorRole || "admin",
      };
      const updated: Complaint = {
        ...existing,
        status,
        updatedAt: new Date().toISOString(),
        timeline: [...existing.timeline, update],
        ...(note ? { resolutionNotes: note } : {}),
      };

      setComplaints((prev) => prev.map((c) => (c.id === id ? updated : c)));
      runPersist(() => persistComplaint(updated));
    },
    [complaints, runPersist]
  );

  const addNotification = useCallback(
    (
      notification: Omit<Notification, "id" | "read" | "createdAt"> &
        Partial<Pick<Notification, "read" | "createdAt">>
    ) => {
      if (!preferences.notificationsEnabled) return;
      const created: Notification = {
        ...notification,
        id: createLocalId("notif"),
        read: notification.read ?? false,
        createdAt: notification.createdAt ?? new Date().toISOString(),
      };
      setNotifications((prev) => [created, ...prev]);
      runPersist(() => persistNotification(created));
    },
    [preferences.notificationsEnabled, runPersist]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
      setNotifications(updated);
      updated
        .filter((n) => n.id === id && n.read)
        .forEach((n) => runPersist(() => persistNotification(n)));
    },
    [notifications, runPersist]
  );

  const markAllNotificationsRead = useCallback(() => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updated);
    updated.forEach((n) => runPersist(() => persistNotification(n)));
  }, [notifications, runPersist]);

  const addTask = useCallback(
    (task: MaintenanceTask) => {
      setTasks((prev) => [...prev, task]);
      runPersist(() => persistTask(task));
    },
    [runPersist]
  );

  const updateTaskStatus = useCallback(
    (id: string, status: ComplaintStatus) => {
      const existing = tasks.find((t) => t.id === id);
      if (!existing) return;
      const updated: MaintenanceTask = { ...existing, status };
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      runPersist(() => persistTask(updated));
    },
    [runPersist, tasks]
  );

  const addWorkNote = useCallback(
    (taskId: string, note: string) => {
      const existing = tasks.find((t) => t.id === taskId);
      if (!existing) return;
      const updated: MaintenanceTask = {
        ...existing,
        workNotes: [...existing.workNotes, note],
      };
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      runPersist(() => persistTask(updated));
    },
    [runPersist, tasks]
  );

  const assignComplaint = useCallback(
    (id: string, departmentId: string, staffId: string, staffName: string) => {
      const existing = complaints.find((c) => c.id === id);
      if (!existing) return;
      const updated: Complaint = {
        ...existing,
        departmentId,
        assignedStaffId: staffId,
        assignedStaffName: staffName,
        status: "Assigned",
        updatedAt: new Date().toISOString(),
        timeline: [
          ...existing.timeline,
          {
            id: createLocalId("update"),
            complaintId: id,
            status: "Assigned",
            note: `Assigned to ${staffName}`,
            createdAt: new Date().toISOString(),
            author: "Admin User",
            authorRole: "admin",
          },
        ],
      };
      setComplaints((prev) => prev.map((c) => (c.id === id ? updated : c)));
      runPersist(() => persistComplaint(updated));
    },
    [complaints, runPersist]
  );

  const updateComplaintPriority = useCallback(
    (id: string, priority: Complaint["priority"]) => {
      const existing = complaints.find((c) => c.id === id);
      if (!existing) return;
      const updated: Complaint = {
        ...existing,
        priority,
        updatedAt: new Date().toISOString(),
      };
      setComplaints((prev) => prev.map((c) => (c.id === id ? updated : c)));
      runPersist(() => persistComplaint(updated));
    },
    [complaints, runPersist]
  );

  const saveComplaintManagement = useCallback(
    (
      id: string,
      changes: {
        departmentId?: string;
        assignedStaffId?: string;
        assignedStaffName?: string;
        status?: ComplaintStatus;
        priority?: Complaint["priority"];
        note?: string;
      }
    ) => {
      const existing = complaints.find((complaint) => complaint.id === id);
      if (!existing) return;

      const now = new Date().toISOString();
      const nextStatus = changes.status ?? existing.status;
      const timeline = [...existing.timeline];

      if (
        changes.note ||
        nextStatus !== existing.status ||
        changes.assignedStaffName !== undefined
      ) {
        const note =
          changes.note ||
          (nextStatus !== existing.status
            ? `Status changed to ${nextStatus}`
            : `Assigned to ${changes.assignedStaffName}`);

        timeline.push({
          id: createLocalId("update"),
          complaintId: id,
          status: nextStatus,
          note,
          createdAt: now,
          author: "Admin User",
          authorRole: "admin",
        });
      }

      const updated: Complaint = {
        ...existing,
        ...(changes.departmentId !== undefined ? { departmentId: changes.departmentId } : {}),
        ...(changes.assignedStaffId !== undefined
          ? { assignedStaffId: changes.assignedStaffId }
          : {}),
        ...(changes.assignedStaffName !== undefined
          ? { assignedStaffName: changes.assignedStaffName }
          : {}),
        status: nextStatus,
        priority: changes.priority ?? existing.priority,
        updatedAt: now,
        ...(changes.note ? { resolutionNotes: changes.note } : {}),
        timeline,
      };

      setComplaints((previous) =>
        previous.map((complaint) => (complaint.id === id ? updated : complaint))
      );
      runPersist(() => persistComplaint(updated));
    },
    [complaints, runPersist]
  );

  const addDepartment = useCallback(
    (dept: Department) => {
      setDepartments((prev) => [...prev, dept]);
      runPersist(() => persistDepartment(dept));
    },
    [runPersist]
  );

  const updateDepartment = useCallback(
    (id: string, dept: Partial<Department>) => {
      const existing = departments.find((d) => d.id === id);
      if (!existing) return;
      const updated: Department = { ...existing, ...dept };
      setDepartments((prev) => prev.map((d) => (d.id === id ? updated : d)));
      runPersist(() => persistDepartment(updated));
    },
    [departments, runPersist]
  );

  const deleteDepartment = useCallback(
    (id: string) => {
      setDepartments((prev) => prev.filter((d) => d.id !== id));
      runPersist(() => deleteDepartmentRecord(id));
    },
    [runPersist]
  );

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
    if (!currentUser) return;
    if (isLocalAccountId(currentUser.id)) {
      setSettings(loadLocalSettings(currentUser.id));
    }
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser || !isLocalAccountId(currentUser.id)) return;
    saveLocalSettings(currentUser.id, settings);
  }, [currentUser, settings]);

  useEffect(() => {
    document.documentElement.classList.toggle("compact-mode", settings.compactMode);
  }, [settings.compactMode]);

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

  const updateSettings = useCallback(
    async (changes: Partial<UserSettings>) => {
      const next = normalizeSettings({ ...settings, ...changes });
      setSettings(next);

      if (!currentUser) return;

      if (isLocalAccountId(currentUser.id)) {
        saveLocalSettings(currentUser.id, next);
        return;
      }

      const { error } = await supabase.from("user_settings").upsert(
        {
          user_id: currentUser.id,
          settings: next,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

      if (error) console.error("Campus360 settings update failed:", error.message);
    },
    [currentUser, settings]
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
    saveComplaintManagement,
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
    settings,
    updateSettings,
    uploadAvatar,
    refreshWorkspace,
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
