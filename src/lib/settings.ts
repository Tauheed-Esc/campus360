export interface UserSettings {
  compactMode: boolean;
  autoRefresh: boolean;
  showQuickReportHints: boolean;
  staffOnlyMyTasks: boolean;
  adminShowCriticalAlerts: boolean;
  adminShowSystemActivity: boolean;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  compactMode: false,
  autoRefresh: true,
  showQuickReportHints: true,
  staffOnlyMyTasks: false,
  adminShowCriticalAlerts: true,
  adminShowSystemActivity: true,
};

export function normalizeSettings(value: Partial<UserSettings> | null | undefined): UserSettings {
  return { ...DEFAULT_USER_SETTINGS, ...(value ?? {}) };
}

const key = (userId: string) => `campus360:settings:${userId}`;

export function loadLocalSettings(userId: string): UserSettings {
  try {
    const raw = window.localStorage.getItem(key(userId));
    return normalizeSettings(raw ? (JSON.parse(raw) as Partial<UserSettings>) : null);
  } catch {
    return DEFAULT_USER_SETTINGS;
  }
}

export function saveLocalSettings(userId: string, settings: UserSettings) {
  try {
    window.localStorage.setItem(key(userId), JSON.stringify(settings));
  } catch {
    // Settings still apply for this session if storage is unavailable.
  }
}
