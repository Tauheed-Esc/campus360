import type {
  Complaint,
  MaintenanceTask,
  Notification,
  NotificationPreferences,
  Profile,
} from "@/lib/types";

export type GuestWorkspaceState = {
  profile: Profile;
  complaints: Complaint[];
  tasks: MaintenanceTask[];
  notifications: Notification[];
  preferences: NotificationPreferences;
};

export const DEFAULT_PREFERENCES: NotificationPreferences = {
  notificationsEnabled: true,
  emailNotifications: true,
  smsNotifications: false,
  pushNotifications: true,
  theme: "dark",
};

const key = (userId: string) => `campus360:guest:${userId}`;

export function loadGuestWorkspace(userId: string): GuestWorkspaceState | null {
  try {
    const raw = window.localStorage.getItem(key(userId));
    return raw ? (JSON.parse(raw) as GuestWorkspaceState) : null;
  } catch {
    return null;
  }
}

export function saveGuestWorkspace(userId: string, state: GuestWorkspaceState) {
  try {
    window.localStorage.setItem(key(userId), JSON.stringify(state));
  } catch {
    // Storage can be disabled in private browsing. The demo still works in memory.
  }
}
