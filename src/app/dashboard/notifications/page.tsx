"use client";

import { useState, useMemo } from "react";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bell, CheckCheck, FileText, Wrench, RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";
import { timeAgo } from "@/lib/constants";
import type { Notification } from "@/lib/types";

const notifIcons: Record<Notification["type"], React.ReactNode> = {
  complaint_submitted: <FileText className="h-4 w-4 text-[#7865FF]" />,
  complaint_assigned: <Wrench className="h-4 w-4 text-[#00D4FF]" />,
  status_changed: <RefreshCw className="h-4 w-4 text-[#FFB84D]" />,
  task_completed: <CheckCircle2 className="h-4 w-4 text-[#22C98B]" />,
  complaint_reopened: <AlertCircle className="h-4 w-4 text-[#FF647C]" />,
};

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead, currentUser } = useApp();
  const [filter, setFilter] = useState<string>("all");

  const filteredNotifications = useMemo(() => {
    let result = [...notifications];
    if (filter !== "all") {
      result = result.filter((n) => n.type === filter);
    }
    return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [notifications, filter]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = (id: string) => {
    markNotificationRead(id);
  };

  const handleMarkAllRead = () => {
    markAllNotificationsRead();
  };

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Notifications
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Stay updated on complaint activity
            </p>
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={handleMarkAllRead} className="gap-2">
              <CheckCheck className="h-4 w-4" />
              Mark All Read
            </Button>
          )}
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {["all", "complaint_submitted", "complaint_assigned", "status_changed", "task_completed", "complaint_reopened"].map((type) => (
            <Button
              key={type}
              variant={filter === type ? "gradient" : "outline"}
              size="sm"
              onClick={() => setFilter(type)}
              className="whitespace-nowrap"
            >
              {type === "all" ? "All" : type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
            </Button>
          ))}
        </div>

        {/* Notifications List */}
        <div className="space-y-2">
          {filteredNotifications.length === 0 ? (
            <Card className="p-12 text-center">
              <Bell className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-sm font-medium text-foreground">No notifications</p>
              <p className="text-xs text-muted-foreground mt-1">
                You're all caught up!
              </p>
            </Card>
          ) : (
            filteredNotifications.map((n) => (
              <Card
                key={n.id}
                className={cn(
                  "glass-card p-4 cursor-pointer transition-all",
                  !n.read && "border-primary/20 bg-primary/[0.02]"
                )}
                onClick={() => handleMarkRead(n.id)}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 h-10 w-10 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-center">
                    {notifIcons[n.type]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-foreground">
                        {n.title}
                      </p>
                      {!n.read && (
                        <span className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground/70 mt-0.5">
                      {n.message}
                    </p>
                    <p className="text-[10px] text-muted-foreground/50 mt-1">
                      {timeAgo(n.createdAt)}
                    </p>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}