"use client";

import { useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { useApp as useAppContext } from "@/contexts/AppContext";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const { currentUser, updateProfile, addNotification } = useApp();
  const router = useRouter();
  const [name, setName] = useState(currentUser?.name || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [phone, setPhone] = useState(currentUser?.phone || "");
  const [campus, setCampus] = useState(currentUser?.campus || "KITSW Main Campus");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const handleSave = () => {
    updateProfile(currentUser?.id || "", { name, email, phone, campus });
    addNotification({
      type: "status_changed",
      title: "Profile Updated",
      message: "Your profile has been updated successfully",
      userId: currentUser?.id || "",
      read: false,
    });
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Settings
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage your account and preferences
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile */}
          <Card className="glass-card lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-lg">
                    {currentUser?.name?.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-lg font-semibold text-foreground">
                    {currentUser?.name}
                  </p>
                  <p className="text-sm text-muted-foreground">{currentUser?.email}</p>
                  <Badge
                    variant="outline"
                    className="text-[10px] font-medium mt-1"
                    style={{
                      color: "#7865FF",
                      borderColor: "#7865FF40",
                      background: "#7865FF15",
                    }}
                  >
                    {currentUser?.role}
                  </Badge>
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-muted-foreground/70 mb-1">
                    Full Name
                  </label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground/70 mb-1">
                    Email
                  </label>
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground/70 mb-1">
                    Phone
                  </label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground/70 mb-1">
                    Campus
                  </label>
                  <Input value={campus} onChange={(e) => setCampus(e.target.value)} />
                </div>
              </div>
              <Button variant="gradient" onClick={handleSave}>
                Save Changes
              </Button>
            </CardContent>
          </Card>

          {/* Notification Preferences */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Notification Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Enable Notifications</p>
                  <p className="text-xs text-muted-foreground/60">Receive all notifications</p>
                </div>
                <Switch
                  checked={notificationsEnabled}
                  onCheckedChange={setNotificationsEnabled}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Email Notifications</p>
                  <p className="text-xs text-muted-foreground/60">Receive via email</p>
                </div>
                <Switch
                  checked={emailNotifications}
                  onCheckedChange={setEmailNotifications}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">SMS Notifications</p>
                  <p className="text-xs text-muted-foreground/60">Receive via SMS</p>
                </div>
                <Switch
                  checked={smsNotifications}
                  onCheckedChange={setSmsNotifications}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Push Notifications</p>
                  <p className="text-xs text-muted-foreground/60">Receive via push</p>
                </div>
                <Switch
                  checked={pushNotifications}
                  onCheckedChange={setPushNotifications}
                />
              </div>
            </CardContent>
          </Card>

          {/* Theme Settings */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Theme Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Dark Theme</p>
                  <p className="text-xs text-muted-foreground/60">Use dark mode</p>
                </div>
                <Switch
                  checked={theme === "dark"}
                  onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Accent Color</p>
                  <p className="text-xs text-muted-foreground/60">Primary accent</p>
                </div>
                <div className="flex gap-2">
                  {["#7865FF", "#00D4FF", "#22C98B", "#FFB84D", "#FF647C"].map((color) => (
                    <button
                      key={color}
                      onClick={() => setTheme("dark")}
                      className={cn(
                        "h-6 w-6 rounded-full border-2 transition-all",
                        theme === "dark" && color === "#7865FF" && "border-white scale-110",
                        theme === "dark" && color === "#00D4FF" && "border-white scale-110",
                        theme === "dark" && color === "#22C98B" && "border-white scale-110",
                        theme === "dark" && color === "#FFB84D" && "border-white scale-110",
                        theme === "dark" && color === "#FF647C" && "border-white scale-110"
                      )}
                      style={{ background: color }}
                    />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}