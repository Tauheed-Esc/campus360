"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Camera, Image as ImageIcon, ShieldCheck } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import { initialsFromName } from "@/lib/profile-name";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const countries = [
  { code: "IN", flag: "🇮🇳", dial: "+91", min: 10, max: 10, label: "India" },
  { code: "US", flag: "🇺🇸", dial: "+1", min: 10, max: 10, label: "United States" },
  { code: "GB", flag: "🇬🇧", dial: "+44", min: 10, max: 11, label: "United Kingdom" },
  { code: "AE", flag: "🇦🇪", dial: "+971", min: 8, max: 9, label: "UAE" },
  { code: "SA", flag: "🇸🇦", dial: "+966", min: 9, max: 10, label: "Saudi Arabia" },
  { code: "AU", flag: "🇦🇺", dial: "+61", min: 9, max: 10, label: "Australia" },
  { code: "CA", flag: "🇨🇦", dial: "+1", min: 10, max: 10, label: "Canada" },
  { code: "DE", flag: "🇩🇪", dial: "+49", min: 10, max: 12, label: "Germany" },
  { code: "FR", flag: "🇫🇷", dial: "+33", min: 9, max: 10, label: "France" },
  { code: "SG", flag: "🇸🇬", dial: "+65", min: 8, max: 8, label: "Singapore" },
];

function findCountry(code?: string) {
  return countries.find((country) => country.code === code) ?? countries[0];
}

export default function SettingsPage() {
  const {
    currentUser,
    isGuest,
    preferences,
    updateProfile,
    updatePreferences,
    uploadAvatar,
  } = useApp();

  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(currentUser?.name || "");
  const [phone, setPhone] = useState(
    (currentUser?.phone || "").replace(/\D/g, "")
  );
  const [countryCode, setCountryCode] = useState(
    currentUser?.phoneCountryCode || "IN"
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    setName(currentUser.name || "");
    setPhone((currentUser.phone || "").replace(/\D/g, ""));
    setCountryCode(currentUser.phoneCountryCode || "IN");
  }, [currentUser]);

  const country = findCountry(countryCode);

  const handleSaveProfile = async () => {
    if (!currentUser) return;

    if (!name.trim()) {
      toast.error("Enter your full name.");
      return;
    }

    if (phone && (phone.length < country.min || phone.length > country.max)) {
      toast.error(
        `${country.label} numbers must be ${country.min} to ${country.max} digits.`
      );
      return;
    }

    setSaving(true);
    await updateProfile(currentUser.id, {
      name: name.trim(),
      phone,
      phoneCountryCode: countryCode,
    });
    setSaving(false);
    toast.success("Profile updated.");
  };

  const handleAvatar = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file.");
      return;
    }
    await uploadAvatar(file);
    toast.success("Profile photo updated.");
  };

  const handlePreference = async (
    key:
      | "notificationsEnabled"
      | "emailNotifications"
      | "smsNotifications"
      | "pushNotifications",
    value: boolean
  ) => {
    await updatePreferences({ [key]: value });
  };

  const handleTheme = async (value: boolean) => {
    await updatePreferences({ theme: value ? "light" : "dark" });
  };

  return (
    <div className="min-h-screen bg-transparent">
      <div className="mx-auto max-w-7xl p-4 sm:p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground md:text-3xl">
            Settings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your profile, preferences, and appearance
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="glass-card lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <Avatar className="h-20 w-20 border border-white/10">
                  <AvatarImage
                    src={currentUser?.avatar}
                    alt={`${currentUser?.name || "User"} profile photo`}
                  />
                  <AvatarFallback className="text-xl">
                    {initialsFromName(currentUser?.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-lg font-semibold text-foreground">
                      {currentUser?.name || "Guest user"}
                    </p>
                    {isGuest && (
                      <Badge variant="warning" className="text-[10px]">
                        Guest demo
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    {currentUser?.email}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fileRef.current?.click()}
                    >
                      <ImageIcon className="h-4 w-4" />
                      Upload photo
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => cameraRef.current?.click()}
                    >
                      <Camera className="h-4 w-4" />
                      Camera
                    </Button>
                  </div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="hidden"
                    onChange={(event) => handleAvatar(event.target.files?.[0])}
                  />
                  <input
                    ref={cameraRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(event) => handleAvatar(event.target.files?.[0])}
                  />
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground/70">
                    Full name
                  </label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-muted-foreground/70">
                    Roll number
                  </label>
                  <Input
                    value={currentUser?.rollNumber || "Not provided"}
                    disabled
                    className="disabled:opacity-70"
                  />
                  <p className="mt-1 text-[10px] text-muted-foreground/60">
                    Set from your KITSW email and Google profile.
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-xs text-muted-foreground/70">
                    Email
                  </label>
                  <Input value={currentUser?.email || ""} disabled className="disabled:opacity-70" />
                  <p className="mt-1 text-[10px] text-muted-foreground/60">
                    Managed by Google sign in.
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-xs text-muted-foreground/70">
                    Campus
                  </label>
                  <Input value={currentUser?.campus || ""} disabled className="disabled:opacity-70" />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs text-muted-foreground/70">
                    Phone number
                  </label>
                  <div className="flex gap-2">
                    <Select value={countryCode} onValueChange={setCountryCode}>
                      <SelectTrigger className="w-[150px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {countries.map((item) => (
                          <SelectItem key={item.code} value={item.code}>
                            {item.flag} {item.dial}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      inputMode="numeric"
                      autoComplete="tel-national"
                      placeholder={`${country.min} digits`}
                      value={phone}
                      onChange={(event) =>
                        setPhone(event.target.value.replace(/\D/g, "").slice(0, country.max))
                      }
                    />
                  </div>
                  <p className="mt-1 text-[10px] text-muted-foreground/60">
                    {country.flag} {country.label} · {country.dial} · {country.min} to {country.max} digits
                  </p>
                </div>
              </div>

              <Button
                variant="gradient"
                onClick={handleSaveProfile}
                disabled={saving || !currentUser}
              >
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Notification preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <PreferenceRow
                title="Enable notifications"
                description="Show notification activity in your workspace"
                checked={preferences.notificationsEnabled}
                onChange={(value) => handlePreference("notificationsEnabled", value)}
              />
              <Separator />
              <PreferenceRow
                title="Email notifications"
                description="Receive important updates by email"
                checked={preferences.emailNotifications}
                onChange={(value) => handlePreference("emailNotifications", value)}
              />
              <Separator />
              <PreferenceRow
                title="SMS notifications"
                description="Receive text alerts on your phone"
                checked={preferences.smsNotifications}
                onChange={(value) => handlePreference("smsNotifications", value)}
              />
              <Separator />
              <PreferenceRow
                title="Push notifications"
                description="Receive browser push notifications"
                checked={preferences.pushNotifications}
                onChange={(value) => handlePreference("pushNotifications", value)}
              />
              <Separator />
              <PreferenceRow
                title="Light mode"
                description="Turn on light appearance"
                checked={preferences.theme === "light"}
                onChange={handleTheme}
              />
              <div className="flex items-start gap-2 rounded-lg bg-white/[0.02] p-3 text-[10px] leading-relaxed text-muted-foreground/60">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Preferences are saved to your account immediately.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function PreferenceRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground/60">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
