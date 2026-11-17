"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Bell,
  ChevronDown,
  LogOut,
  User,
  Settings,
  CheckCheck,
  FileText,
  Wrench,
  AlertCircle,
  RefreshCw,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useApp } from "@/contexts/AppContext";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { timeAgo } from "@/lib/constants";
import type { Notification } from "@/lib/types";

const roleLabels: Record<string, string> = {
  student: "Student",
  staff: "Maintenance Staff",
  admin: "Administrator",
};

const roleColors: Record<string, string> = {
  student: "bg-[#00D4FF]/15 text-[#00D4FF]",
  staff: "bg-[#FFB84D]/15 text-[#FFB84D]",
  admin: "bg-[#7865FF]/15 text-[#7865FF]",
};

const notifIcons: Record<Notification["type"], React.ReactNode> = {
  complaint_submitted: <FileText className="h-4 w-4 text-[#7865FF]" />,
  complaint_assigned: <Wrench className="h-4 w-4 text-[#00D4FF]" />,
  status_changed: <RefreshCw className="h-4 w-4 text-[#FFB84D]" />,
  task_completed: <CheckCheck className="h-4 w-4 text-[#22C98B]" />,
  complaint_reopened: <AlertCircle className="h-4 w-4 text-[#FF647C]" />,
};

export function Topbar({ onMenuClick }: { onMenuClick?: () => void }) {
  const router = useRouter();
  const {
    currentUser,
    currentRole,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setCurrentRole,
    setCurrentUserId,
  } = useApp();
  const [search, setSearch] = useState("");

  const userNotifications = notifications.filter(
    (n) => !currentUser || n.userId === currentUser.id || currentRole === "admin"
  );
  const unreadCount = userNotifications.filter((n) => !n.read).length;

  const initials = currentUser?.name
    ? currentUser.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  const handleLogout = () => {
    setCurrentRole(null);
    setCurrentUserId(null);
    router.push("/login");
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/dashboard/complaints?q=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-white/[0.06] bg-[#080B16]/80 backdrop-blur-xl">
      <div className="flex h-full items-center gap-3 px-4 md:px-6">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/[0.06]"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden md:flex items-center gap-2 text-sm">
          <span className="text-muted-foreground/60">Campus:</span>
          <span className="font-medium text-foreground">KITSW, Warangal</span>
        </div>

        <form onSubmit={handleSearch} className="flex-1 max-w-md ml-auto md:ml-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search complaints, tasks..."
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-white/10 bg-white/[0.03] text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 transition-colors"
            />
          </div>
        </form>

        <div className="flex items-center gap-2 ml-auto">
          <Popover>
            <PopoverTrigger asChild>
              <button
                className="relative p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-white/[0.06] transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF647C] px-1 text-[10px] font-semibold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0">
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                <span className="text-sm font-semibold">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-xs text-primary hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {userNotifications.length === 0 ? (
                  <div className="p-6 text-center text-sm text-muted-foreground">
                    No notifications yet
                  </div>
                ) : (
                  userNotifications.slice(0, 8).map((n) => (
                    <button
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className={cn(
                        "flex w-full items-start gap-3 px-4 py-3 text-left border-b border-white/[0.04] hover:bg-white/[0.03] transition-colors",
                        !n.read && "bg-primary/[0.04]"
                      )}
                    >
                      <span className="mt-0.5 flex-shrink-0">{notifIcons[n.type]}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {n.title}
                        </p>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {n.message}
                        </p>
                        <p className="text-[10px] text-muted-foreground/60 mt-1">
                          {timeAgo(n.createdAt)}
                        </p>
                      </div>
                      {!n.read && (
                        <span className="mt-1.5 h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                      )}
                    </button>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 rounded-xl p-1 pr-2 hover:bg-white/[0.06] transition-colors">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                </Avatar>
                <div className="hidden sm:flex flex-col items-start leading-tight">
                  <span className="text-sm font-medium text-foreground">
                    {currentUser?.name ?? "Guest"}
                  </span>
                  <span className="text-[10px] text-muted-foreground/70">
                    {currentRole ? roleLabels[currentRole] : "Not signed in"}
                  </span>
                </div>
                <ChevronDown className="h-4 w-4 text-muted-foreground/60 hidden sm:block" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span className="text-sm">{currentUser?.name ?? "Guest"}</span>
                  <span className="text-xs font-normal text-muted-foreground">
                    {currentUser?.email ?? ""}
                  </span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {currentRole && (
                <div className="px-2 py-1.5">
                  <Badge className={cn("text-[10px]", roleColors[currentRole])}>
                    {roleLabels[currentRole]}
                  </Badge>
                </div>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/dashboard/settings")}>
                <User className="h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/dashboard/settings")}>
                <Settings className="h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-[#FF647C]">
                <LogOut className="h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
