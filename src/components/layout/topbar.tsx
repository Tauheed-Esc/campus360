"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CaretDown,
  CheckCircle,
  FileText,
  List,
  MagnifyingGlass,
  SignOut,
  Gear,
  UserCircle,
  WarningCircle,
  ArrowsClockwise,
  Wrench,
} from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";
import { useApp } from "@/contexts/AppContext";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AvatarImage } from "@/components/ui/avatar";
import { timeAgo } from "@/lib/constants";
import { supabase } from "@/integrations/supabase/client";
import type { Notification } from "@/lib/types";

const roleLabels: Record<string, string> = {
  student: "Student",
  staff: "Maintenance staff",
  admin: "Administrator",
};

const notifIcons: Record<Notification["type"], React.ReactNode> = {
  complaint_submitted: <FileText size={18} aria-hidden="true" />,
  complaint_assigned: <Wrench size={18} aria-hidden="true" />,
  status_changed: <ArrowsClockwise size={18} aria-hidden="true" />,
  task_completed: <CheckCircle size={18} aria-hidden="true" />,
  complaint_reopened: <WarningCircle size={18} aria-hidden="true" />,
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
    isGuest,
    preferences,
  } = useApp();
  const [search, setSearch] = useState("");
  const [confirmLogout, setConfirmLogout] = useState(false);

  const userNotifications = preferences.notificationsEnabled
    ? notifications.filter(
        (n) => !currentUser || n.userId === currentUser.id || currentRole === "admin"
      )
    : [];
  const unreadCount = userNotifications.filter((n) => !n.read).length;

  const initials = currentUser?.name
    ? currentUser.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentRole(null);
    setCurrentUserId(null);
    setConfirmLogout(false);
    router.push("/login");
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/dashboard/complaints?q=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-black/90 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 md:px-6">
        <button
          onClick={onMenuClick}
          className="focus-ring rounded-lg p-2 text-[#9B9B9B] transition-colors duration-300 hover:bg-[#272727] hover:text-white motion-base"
          aria-label="Open menu"
        >
          <List size={20} />
        </button>

        <div className="hidden items-center gap-2 text-sm md:flex">
          <span className="caption-5 text-[#9B9B9B]">Workspace</span>
          <span className="title-5 text-white">
            {isGuest ? "Guest demo" : "KITSW, Warangal"}
          </span>
        </div>

        <form onSubmit={handleSearch} className="ml-auto max-w-md flex-1 md:ml-4">
          <div className="relative">
            <MagnifyingGlass
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B9B9B]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search complaints, tasks"
              aria-label="Search complaints and tasks"
              className="focus-ring h-10 w-full rounded-lg border border-white/5 bg-[#181818] pl-9 pr-3 text-sm text-white placeholder:text-[#9B9B9B]"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <button
                className="focus-ring relative rounded-lg p-2 text-[#9B9B9B] transition-colors duration-300 hover:bg-[#272727] hover:text-white motion-base"
                aria-label="Notifications"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF647C] px-1 text-xs font-semibold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="surface w-80 p-0">
              <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
                <span className="title-4">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="caption-5 text-primary transition-opacity duration-300 hover:opacity-70"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {userNotifications.length === 0 ? (
                  <div className="p-6 text-center">
                    <p className="body-6 text-[#9B9B9B]">No notifications yet</p>
                  </div>
                ) : (
                  userNotifications.slice(0, 8).map((n) => (
                    <button
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className={cn(
                        "flex w-full items-start gap-3 border-b border-white/5 px-4 py-3 text-left transition-colors duration-300 hover:bg-[#272727] motion-base",
                        !n.read && "bg-[#181818]"
                      )}
                    >
                      <span className="mt-0.5 shrink-0 text-[#9B9B9B]">
                        {notifIcons[n.type]}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="title-5 block truncate text-white">{n.title}</span>
                        <span className="caption-5 mt-1 block text-[#9B9B9B]">{n.message}</span>
                        <span className="caption-5 mt-1 block text-[#9B9B9B]">{timeAgo(n.createdAt)}</span>
                      </span>
                      {!n.read && (
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#7865FF]" />
                      )}
                    </button>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="focus-ring flex items-center gap-2 rounded-lg p-1 pr-2 transition-colors duration-300 hover:bg-[#272727] motion-base">
                <Avatar className="h-8 w-8">
                  <AvatarImage
                    src={currentUser?.avatar}
                    alt={`${currentUser?.name || "User"} profile photo`}
                  />
                  <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                </Avatar>
                <span className="hidden flex-col items-start leading-tight sm:flex">
                  <span className="title-5 text-white">{currentUser?.name ?? "Guest"}</span>
                  <span className="caption-5 text-[#9B9B9B]">
                    {isGuest
                      ? "Guest demo"
                      : currentRole
                        ? roleLabels[currentRole]
                        : "Not signed in"}
                  </span>
                </span>
                <CaretDown size={16} className="hidden text-[#9B9B9B] sm:block" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="surface w-56">
              <DropdownMenuLabel>
                <span className="block title-4">{currentUser?.name ?? "Guest"}</span>
                <span className="mt-1 block caption-5 text-[#9B9B9B]">
                  {currentUser?.email ?? ""}
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/5" />
              <DropdownMenuItem onClick={() => router.push("/dashboard/profile")}>
                <UserCircle size={16} aria-hidden="true" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/dashboard/settings")}>
                <Gear size={16} aria-hidden="true" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-white/5" />
              <DropdownMenuItem
                onClick={() => setConfirmLogout(true)}
                className="text-[#FF647C]"
              >
                <SignOut size={16} aria-hidden="true" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <AlertDialog open={confirmLogout} onOpenChange={setConfirmLogout}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out of Campus360?</AlertDialogTitle>
            <AlertDialogDescription>
              You will need to sign in again to access your workspace.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:space-x-0">
            <AlertDialogCancel className="mt-0 border border-white/10 bg-white/[0.04] text-foreground hover:bg-white/[0.08] hover:text-foreground">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => void handleLogout()}
              className="border border-[#FF647C]/40 bg-[#FF647C]/15 text-[#FF647C] hover:bg-[#FF647C]/25 hover:text-[#FF647C]"
            >
              Sign out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </header>
  );
}
