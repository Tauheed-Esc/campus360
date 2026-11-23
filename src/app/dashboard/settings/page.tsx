"use client";

import type { ReactNode } from "react";
import { toast } from "sonner";
import {
  BellRing,
  LayoutDashboard,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Wrench,
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { DEFAULT_USER_SETTINGS } from "@/lib/settings";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

export default function SettingsPage() {
  const {
    currentRole,
    preferences,
    settings,
    updatePreferences,
    updateSettings,
  } = useApp();

  const handlePreference = async (
    key: "notificationsEnabled" | "emailNotifications" | "smsNotifications" | "pushNotifications",
    value: boolean
  ) => {
    await updatePreferences({ [key]: value });
  };

  const handleTheme = async (value: boolean) => {
    await updatePreferences({ theme: value ? "light" : "dark" });
  };

  const handleReset = async () => {
    await updateSettings(DEFAULT_USER_SETTINGS);
    await updatePreferences({
      notificationsEnabled: true,
      emailNotifications: true,
      smsNotifications: false,
      pushNotifications: true,
      theme: "dark",
    });
    toast.success("Settings reset to defaults.");
  };

  return (
    <div className="min-h-screen bg-transparent">
      <div className="mx-auto max-w-4xl p-4 sm:p-6">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground md:text-3xl">Settings</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Control your appearance, notifications, and workspace behavior
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => void handleReset()} className="gap-2">
            <RotateCcw className="h-4 w-4" />
            Reset defaults
          </Button>
        </div>

        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <SlidersHorizontal className="h-4 w-4 text-primary" />
                General
              </CardTitle>
              <CardDescription>Applied across your workspace.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <PreferenceRow
                icon={<Sun className="h-4 w-4 text-[#FFB84D]" />}
                title="Light mode"
                description="Use the light appearance. Saved for this account."
                checked={preferences.theme === "light"}
                onChange={(value) => void handleTheme(value)}
              />
              <Separator />
              <PreferenceRow
                icon={<LayoutDashboard className="h-4 w-4 text-primary" />}
                title="Compact mode"
                description="Reduce spacing in dashboards and cards."
                checked={settings.compactMode}
                onChange={(value) => void updateSettings({ compactMode: value })}
              />
              <Separator />
              <PreferenceRow
                icon={<RefreshCw className="h-4 w-4 text-[#00D4FF]" />}
                title="Auto-refresh workspace"
                description="Reload complaints and notifications when you return to the tab."
                checked={settings.autoRefresh}
                onChange={(value) => void updateSettings({ autoRefresh: value })}
              />
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BellRing className="h-4 w-4 text-[#FFB84D]" />
                Notification preferences
              </CardTitle>
              <CardDescription>Choose which updates you want to receive.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <PreferenceRow
                icon={<BellRing className="h-4 w-4 text-primary" />}
                title="Enable notifications"
                description="Show notification activity in your workspace."
                checked={preferences.notificationsEnabled}
                onChange={(value) => void handlePreference("notificationsEnabled", value)}
              />
              <Separator />
              <PreferenceRow
                icon={<span className="text-sm">✉️</span>}
                title="Email notifications"
                description="Receive important updates by email."
                checked={preferences.emailNotifications}
                disabled={!preferences.notificationsEnabled}
                onChange={(value) => void handlePreference("emailNotifications", value)}
              />
              <Separator />
              <PreferenceRow
                icon={<span className="text-sm">📱</span>}
                title="SMS notifications"
                description="Receive text alerts on your phone."
                checked={preferences.smsNotifications}
                disabled={!preferences.notificationsEnabled}
                onChange={(value) => void handlePreference("smsNotifications", value)}
              />
              <Separator />
              <PreferenceRow
                icon={<span className="text-sm">🔔</span>}
                title="Push notifications"
                description="Receive browser push notifications."
                checked={preferences.pushNotifications}
                disabled={!preferences.notificationsEnabled}
                onChange={(value) => void handlePreference("pushNotifications", value)}
              />
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                {currentRole === "admin" ? (
                  <ShieldCheck className="h-4 w-4 text-[#22C98B]" />
                ) : currentRole === "staff" ? (
                  <Wrench className="h-4 w-4 text-[#00D4FF]" />
                ) : (
                  <Sparkles className="h-4 w-4 text-primary" />
                )}
                {currentRole === "admin"
                  ? "Administrator settings"
                  : currentRole === "staff"
                    ? "Maintenance staff settings"
                    : "Student settings"}
              </CardTitle>
              <CardDescription>Options specific to your role.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {currentRole === "student" && (
                <PreferenceRow
                  icon={<Sparkles className="h-4 w-4 text-primary" />}
                  title="Quick report hints"
                  description="Show helper text while creating a quick report."
                  checked={settings.showQuickReportHints}
                  onChange={(value) => void updateSettings({ showQuickReportHints: value })}
                />
              )}

              {currentRole === "staff" && (
                <PreferenceRow
                  icon={<Wrench className="h-4 w-4 text-[#00D4FF]" />}
                  title="Only show my tasks"
                  description="Hide tasks assigned to other staff members."
                  checked={settings.staffOnlyMyTasks}
                  onChange={(value) => void updateSettings({ staffOnlyMyTasks: value })}
                />
              )}

              {currentRole === "admin" && (
                <>
                  <PreferenceRow
                    icon={<ShieldCheck className="h-4 w-4 text-[#FF647C]" />}
                    title="Show critical alerts"
                    description="Highlight critical complaints on the admin overview."
                    checked={settings.adminShowCriticalAlerts}
                    onChange={(value) => void updateSettings({ adminShowCriticalAlerts: value })}
                  />
                  <Separator />
                  <PreferenceRow
                    icon={<RefreshCw className="h-4 w-4 text-primary" />}
                    title="Show system activity"
                    description="Display the recent activity feed on the admin overview."
                    checked={settings.adminShowSystemActivity}
                    onChange={(value) => void updateSettings({ adminShowSystemActivity: value })}
                  />
                </>
              )}

              {!currentRole && (
                <p className="text-sm text-muted-foreground">Your role-specific settings will appear after sign in.</p>
              )}
            </CardContent>
          </Card>

          <div className="flex items-start gap-2 rounded-lg bg-white/[0.02] p-3 text-[11px] leading-relaxed text-muted-foreground/70">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Settings save automatically and are stored securely for your account.
          </div>
        </div>
      </div>
    </div>
  );
}

function PreferenceRow({
  icon,
  title,
  description,
  checked,
  disabled,
  onChange,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 shrink-0">{icon}</span>
        <div>
          <p className="text-sm font-medium text-foreground">{title}</p>
          <p className="mt-0.5 text-xs text-muted-foreground/70">{description}</p>
        </div>
      </div>
      <Switch checked={checked} disabled={disabled} onCheckedChange={onChange} />
    </div>
  );
}
