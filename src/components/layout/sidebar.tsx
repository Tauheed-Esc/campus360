"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CaretLeft,
  CaretRight,
  ChartBar,
  CircleQuestion,
  ClipboardText,
  Gear,
  House,
  ListChecks,
  PlusCircle,
  UsersThree,
  Wrench,
  Buildings,
  FolderOpen,
} from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { useApp } from "@/contexts/AppContext";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  roles: ("student" | "staff" | "admin")[];
}

const navItems: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: <House size={20} />, roles: ["student", "staff", "admin"] },
  { label: "Report an issue", href: "/dashboard/report", icon: <PlusCircle size={20} />, roles: ["student"] },
  { label: "My complaints", href: "/dashboard/complaints", icon: <FolderOpen size={20} />, roles: ["student"] },
  { label: "Maintenance tasks", href: "/dashboard/tasks", icon: <Wrench size={20} />, roles: ["staff"] },
  { label: "All complaints", href: "/dashboard/all-complaints", icon: <ListChecks size={20} />, roles: ["admin"] },
  { label: "Analytics", href: "/dashboard/analytics", icon: <ChartBar size={20} />, roles: ["admin"] },
  { label: "Departments", href: "/dashboard/departments", icon: <Buildings size={20} />, roles: ["admin"] },
  { label: "Team management", href: "/dashboard/team", icon: <UsersThree size={20} />, roles: ["admin"] },
  { label: "Settings", href: "/dashboard/settings", icon: <Gear size={20} />, roles: ["student", "staff", "admin"] },
  { label: "Help and support", href: "/dashboard/help", icon: <CircleQuestion size={20} />, roles: ["student", "staff", "admin"] },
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
        "fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-white/5 bg-[#181818] transition-transform duration-500 motion-base",
        collapsed ? "w-20" : "w-72"
      )}
    >
      <div className="flex h-16 items-center justify-between border-b border-white/5 px-4">
        <Logo showText={!collapsed} size={32} />
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "focus-ring flex h-8 w-8 items-center justify-center rounded-lg bg-[#272727] text-[#9B9B9B] transition-colors duration-300 hover:text-white motion-base",
            collapsed && "rotate-180"
          )}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <CaretRight size={18} /> : <CaretLeft size={18} />}
        </button>
      </div>

      <nav
        className="flex-1 space-y-1 overflow-y-auto p-3"
        role="navigation"
        aria-label="Main navigation"
      >
        {filteredItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "focus-ring flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors duration-300 motion-base",
                isActive
                  ? "bg-[#313131] text-white"
                  : "text-[#9B9B9B] hover:bg-[#272727] hover:text-white",
                collapsed && "justify-center"
              )}
              title={collapsed ? item.label : undefined}
            >
              <span className="flex shrink-0 items-center" aria-hidden="true">
                {item.icon}
              </span>
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/5 p-3">
        {!collapsed && (
          <p className="caption-5 text-center text-[#9B9B9B]">Campus360 v1.0.0</p>
        )}
      </div>
    </aside>
  );
}
