"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle, ClockCounterClockwise } from "@phosphor-icons/react/ssr";
import { Reveal } from "@/components/marketing/reveal";

export function FinalCta() {
  return (
    <section
      id="start"
      aria-labelledby="start-title"
      className="relative overflow-hidden bg-black px-4 pb-24 sm:px-6 md:px-[6vw] md:pb-32"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-52 left-1/2 size-[44rem] -translate-x-1/2 rounded-full border border-white/5 bg-[#181818]" />

      <Reveal>
        <div className="surface relative rounded-2xl p-6 text-center sm:p-10 md:p-14">
          <div className="mx-auto flex size-12 items-center justify-center rounded-lg bg-[#313131]">
            <ChartMark />
          </div>
          <p className="caption-3 mt-8 uppercase tracking-widest text-primary">KITSW demonstration workspace</p>
          <h2 id="start-title" className="heading-5 mt-4 text-white">
            Open Campus360 and try the full loop.
          </h2>
          <p className="body-6 mx-auto mt-4 max-w-xl text-[#9B9B9B]">
            Use the demo buttons on the sign in page to explore the student, staff, and administrator portals with realistic campus data.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/login" className="flat-button button-md inline-flex items-center gap-2 rounded-lg px-3 py-2">
              Open Campus360
              <ArrowRight size={18} weight="bold" aria-hidden="true" />
            </Link>
            <Link href="/dashboard/analytics" className="flat-button button-md inline-flex items-center gap-2 rounded-lg px-3 py-2">
              View analytics
              <ChartMark />
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-3">
            <span className="inline-flex items-center gap-2 caption-5 text-[#9B9B9B]">
              <CheckCircle size={16} className="text-primary" aria-hidden="true" />
              No setup required
            </span>
            <span className="inline-flex items-center gap-2 caption-5 text-[#9B9B9B]">
              <ClockCounterClockwise size={16} className="text-primary" aria-hidden="true" />
              Three role demos
            </span>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function ChartMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 19h16M7 15v-4M12 15V6M17 15v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
