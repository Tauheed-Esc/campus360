"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { Logo } from "./logo";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentRole, authLoading } = useApp();
  const router = useRouter();

  React.useEffect(() => {
    if (!authLoading && !currentRole) {
      router.replace("/login");
    }
  }, [authLoading, currentRole, router]);

  if (authLoading || !currentRole) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="caption-4 text-[#9B9B9B]">
          {authLoading ? "Restoring your session" : "Redirecting to login"}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute left-0 top-0 h-full">
            <Sidebar />
          </div>
        </div>
      )}

      <div className={cn("transition-transform duration-500 motion-base lg:pl-72")}>
        <Topbar onMenuClick={() => setMobileOpen(true)} />
        <main className="p-4 md:p-6 lg:p-8">{children}</main>
        <footer className="mt-8 border-t border-white/5 px-6 py-6">
          <div className="flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <Logo size={24} showText={false} />
              <span className="title-5 text-white">Campus360</span>
              <span className="caption-5 text-[#9B9B9B]">Smarter Campuses. Happier Communities.</span>
            </div>
            <span className="caption-5 text-[#9B9B9B]">
              © {new Date().getFullYear()} Campus360. Demonstration data for KITSW, Warangal.
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
