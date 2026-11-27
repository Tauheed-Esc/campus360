"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { Activity3D } from "@/components/landing/activity-3d";
import { AutoScrollButton } from "@/components/landing/auto-scroll-button";
import { CampusHero } from "@/components/landing/campus-hero";
import { FinalCta } from "@/components/landing/final-cta";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";
import { Lifecycle } from "@/components/landing/lifecycle";
import { RolePortals } from "@/components/landing/role-portals";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { startLandingScroll } from "@/lib/landing-scroll";

export default function Home() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const { currentUser, authLoading } = useApp();

  useEffect(() => {
    if (!authLoading && currentUser) {
      router.replace("/dashboard");
    }
  }, [authLoading, currentUser, router]);

  useEffect(() => {
    if (authLoading || currentUser) return;
    return startLandingScroll(reduced);
  }, [authLoading, currentUser, reduced]);

  if (authLoading || currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-white">
        <p className="caption-4 text-[#9B9B9B]">Opening your workspace...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <a
        href="#top"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-[#313131] focus:px-3 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <LandingHeader />
      <main>
        <CampusHero />
        <Activity3D />
        <Lifecycle />
        <RolePortals />
        <FinalCta />
      </main>
      <LandingFooter />
      <AutoScrollButton />
    </div>
  );
}
