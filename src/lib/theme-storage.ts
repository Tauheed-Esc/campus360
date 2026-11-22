export type ThemePreference = "dark" | "light";

export const THEME_STORAGE_PREFIX = "campus360:theme:";
export const SUPABASE_AUTH_STORAGE_KEY = "sb-vswmgayswqrhyfigfmtn-auth-token";
const LEGACY_THEME_KEY = "campus360:theme";

export function getThemeStorageKey(userId: string) {
  return `${THEME_STORAGE_PREFIX}${userId}`;
}

export function readCachedTheme(userId: string): ThemePreference | null {
  try {
    const value = window.localStorage.getItem(getThemeStorageKey(userId));
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

export function writeCachedTheme(userId: string, theme: ThemePreference) {
  try {
    window.localStorage.setItem(getThemeStorageKey(userId), theme);
    window.localStorage.removeItem(LEGACY_THEME_KEY);
  } catch {
    // The in-memory preference still applies if storage is unavailable.
  }
}
