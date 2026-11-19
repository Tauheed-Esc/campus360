"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentRole, authLoading } = useApp();
  const router = useRouter();

  // Guard: wait for the Supabase session/profile to load before redirecting.
  React.useEffect(() => {
    if (!authLoading && !currentRole) {
      router.replace("/login");
    }
  }, [authLoading, currentRole, router]);

  if (authLoading || !currentRole) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080B16]">
        <div className="text-sm text-muted-foreground">
          {authLoading ? "Restoring your session…" : "Redirecting to login..."}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full">
            <Sidebar />
          </div>
        </div>
      )}

      <div className={cn("lg:pl-72 transition-all duration-300")}>
        <Topbar onMenuClick={() => setMobileOpen(true)} />
        <main className="p-4 md:p-6 lg:p-8">{children}</main>
        <footer className="border-t border-white/[0.06] px-6 py-6 mt-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground">Campus360</span>
              <span className="text-muted-foreground/60">·</span>
              <span className="text-muted-foreground/70">
                Smarter Campuses. Happier Communities.
              </span>
            </div>
            <span className="text-xs text-muted-foreground/50">
              © {new Date().getFullYear()} Campus360. Demo data for KITSW, Warangal.
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
