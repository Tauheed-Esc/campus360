"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  ListChecks,
  Wrench,
  BarChart3,
  Building2,
  Users,
  Settings,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  FolderOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { useApp } from "@/contexts/AppContext";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  roles: ("student" | "staff" | "admin")[];
  badge?: number;
}

const navItems: NavItem[] = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: <LayoutDashboard className="h-5 w-5" />,
    roles: ["student", "staff", "admin"],
  },
  {
    label: "Report an Issue",
    href: "/dashboard/report",
    icon: <PlusCircle className="h-5 w-5" />,
    roles: ["student"],
  },
  {
    label: "My Complaints",
    href: "/dashboard/complaints",
    icon: <FolderOpen className="h-5 w-5" />,
    roles: ["student"],
  },
  {
    label: "Maintenance Tasks",
    href: "/dashboard/tasks",
    icon: <Wrench className="h-5 w-5" />,
    roles: ["staff"],
  },
  {
    label: "All Complaints",
    href: "/dashboard/all-complaints",
    icon: <ListChecks className="h-5 w-5" />,
    roles: ["admin"],
  },
  {
    label: "Analytics",
    href: "/dashboard/analytics",
    icon: <BarChart3 className="h-5 w-5" />,
    roles: ["admin"],
  },
  {
    label: "Departments",
    href: "/dashboard/departments",
    icon: <Building2 className="h-5 w-5" />,
    roles: ["admin"],
  },
  {
    label: "Team Management",
    href: "/dashboard/team",
    icon: <Users className="h-5 w-5" />,
    roles: ["admin"],
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: <Settings className="h-5 w-5" />,
    roles: ["student", "staff", "admin"],
  },
  {
    label: "Help & Support",
    href: "/dashboard/help",
    icon: <HelpCircle className="h-5 w-5" />,
    roles: ["student", "staff", "admin"],
  },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { currentRole } = useApp();

  const filteredItems = navItems.filter((item) =>
    currentRole ? item.roles.includes(currentRole) : true
  );

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen bg-[#0A0E1B] border-r border-white/[0.06] transition-all duration-300 flex flex-col",
        collapsed ? "w-18" : "w-72"
      )}
    >
      <div className="flex h-16 items-center justify-between px-4 border-b border-white/[0.06]">
        <Logo showText={!collapsed} size={32} />
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "p-1.5 rounded-lg text-muted-foreground/70 hover:text-foreground hover:bg-white/[0.06] transition-colors",
            collapsed && "rotate-180"
          )}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="h-5 w-5" />
          ) : (
            <ChevronLeft className="h-5 w-5" />
          )}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1" role="navigation" aria-label="Main navigation">
        {filteredItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                isActive
                  ? "sidebar-item-active text-primary"
                  : "text-muted-foreground/80 hover:text-foreground hover:bg-white/[0.04]",
                collapsed && "justify-center"
              )}
              title={collapsed ? item.label : undefined}
            >
              <span className="flex-shrink-0" aria-hidden="true">
                {item.icon}
              </span>
              {!collapsed && (
                <>
                  <span className="truncate">{item.label}</span>
                  {item.badge && (
                    <span className="ml-auto px-2 py-0.5 text-[10px] font-medium rounded-full bg-primary/20 text-primary">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/[0.06]">
        {!collapsed && (
          <div className="text-xs text-muted-foreground/60 text-center">
            Campus360 v1.0.0
          </div>
        )}
      </div>
    </aside>
  );
}