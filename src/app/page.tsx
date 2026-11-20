"use client";

import { useEffect } from "react";
import { ActivityReel } from "@/components/landing/activity-reel";
import { AutoScrollButton } from "@/components/landing/auto-scroll-button";
import { CampusHero } from "@/components/landing/campus-hero";
import { FinalCta } from "@/components/landing/final-cta";
import { HandoffBridge } from "@/components/landing/handoff-bridge";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";
import { Lifecycle } from "@/components/landing/lifecycle";
import { RolePortals } from "@/components/landing/role-portals";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { startLandingScroll } from "@/lib/landing-scroll";

export default function Home() {
  const reduced = useReducedMotion();

  useEffect(() => startLandingScroll(reduced), [reduced]);

  return (
    <div className="min-h-screen overflow-x-clip bg-black text-white">
      <a
        href="#top"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-[#313131] focus:px-3 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <LandingHeader />
      <main>
        <CampusHero />
        <ActivityReel />
        <HandoffBridge />
        <Lifecycle />
        <RolePortals />
        <FinalCta />
      </main>
      <LandingFooter />
      <AutoScrollButton />
    </div>
  );
}
