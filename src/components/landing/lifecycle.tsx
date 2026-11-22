"use client";

import { useEffect, useRef, useState } from "react";
import { onFrame } from "@/lib/landing-scroll";
import { clamp, easeOutCubic, pinProgress, range } from "@/lib/landing-math";

const SECTION_VH = 360;
const WINDOW = [0.06, 0.92] as const;

const legs = [
  {
    label: "Stage 01",
    title: "Report",
    body: "The student explains the issue, chooses a location, and attaches a photo.",
    color: "#7865FF",
  },
  {
    label: "Stage 02",
    title: "Route",
    body: "An administrator reviews the report, sets priority, and assigns a team.",
    color: "#00D4FF",
  },
  {
    label: "Stage 03",
    title: "Resolve",
    body: "The staff member accepts the task, records notes, and completes the work.",
    color: "#22C98B",
  },
  {
    label: "Stage 04",
    title: "Verify",
    body: "The student confirms the fix or reopens the complaint if it is still broken.",
    color: "#FFB84D",
  },
];

const PATHS = [
  "M120 320 C 200 170, 330 150, 405 260",
  "M405 260 C 520 390, 650 80, 760 220",
  "M760 220 C 850 330, 980 150, 1080 270",
];

export function Lifecycle() {
  const rootRef = useRef<HTMLElement>(null);
  const pathRefs = useRef<SVGPathElement[]>([]);
  const capsuleRef = useRef<SVGGElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const dotsRef = useRef<HTMLSpanElement[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let lastP = -1;
    let current = 0;

    return onFrame(() => {
      const root = rootRef.current;
      if (!root) return;
      const { p, rect, vh } = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const u = range(p, ...WINDOW) * PATHS.length;
      const index = clamp(Math.floor(u), 0, PATHS.length - 1);
      if (index !== current) {
        current = index;
        setActive(index);
      }

      pathRefs.current.forEach((path, i) => {
        const k = easeOutCubic(clamp(u - i));
        path.style.strokeDashoffset = String(1 - k);
        if (i === index) {
          const point = path.getPointAtLength(path.getTotalLength() * k);
          capsuleRef.current!.setAttribute("transform", `translate(${point.x} ${point.y})`);
        }
      });

      const overall = easeOutCubic(range(p, ...WINDOW));
      percentRef.current!.textContent = `${Math.round(overall * 100)}%`;
      labelRef.current!.textContent = legs[index].label;
      titleRef.current!.textContent = legs[index].title;
      bodyRef.current!.textContent = legs[index].body;
      dotsRef.current.forEach((dot, i) => {
        dot.style.background =
          i <= index ? "hsl(var(--primary))" : "hsl(var(--foreground) / 0.15)";
      });
    });
  }, []);

  return (
    <section
      ref={rootRef}
      id="flow"
      aria-labelledby="flow-title"
      className="relative bg-black"
      style={{ height: `${SECTION_VH}svh` }}
    >
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden px-4 pb-8 pt-20 sm:px-6 md:px-[6vw] md:pt-24">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="caption-3 uppercase tracking-widest text-primary">Resolution path</p>
            <h2 id="flow-title" className="heading-5 mt-4 max-w-[18ch] text-white">
              One complaint, drawn from report to close.
            </h2>
          </div>
          <p className="caption-4 text-[#9B9B9B] uppercase" aria-live="off">
            Workflow progress <span ref={percentRef} className="text-white">0%</span>
          </p>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center">
          <svg
            viewBox="0 0 1200 500"
            className="h-auto max-h-full w-full"
            role="img"
            aria-label="The complaint workflow drawn as four connected stages: report, route, resolve, verify."
          >
            <defs>
              <radialGradient id="node-glow">
                <stop offset="0.7" stopColor="#7865FF" stopOpacity="0.3" />
                <stop offset="1" stopColor="#7865FF" stopOpacity="0" />
              </radialGradient>
            </defs>

            <g fill="#fff">
              {Array.from({ length: 48 }, (_, i) => (
                <circle
                  key={i}
                  cx={(i * 197) % 1200}
                  cy={(i * 113) % 500}
                  r={i % 6 === 0 ? 1.3 : 0.6}
                  opacity={0.12 + ((i * 29) % 40) / 100}
                />
              ))}
            </g>

            <circle cx="120" cy="320" r="50" fill="url(#node-glow)" />
            <circle cx="120" cy="320" r="14" fill="#7865FF" opacity="0.3" />
            <circle cx="120" cy="320" r="5" fill="#fff" />

            {PATHS.map((d, i) => (
              <path key={`ghost-${i}`} d={d} fill="none" stroke="#fff" strokeOpacity="0.08" strokeWidth="2" strokeDasharray="4 8" />
            ))}
            {PATHS.map((d, i) => (
              <path
                key={i}
                ref={(el) => {
                  if (el) pathRefs.current[i] = el;
                }}
                d={d}
                pathLength={1}
                fill="none"
                stroke={legs[i].color}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="1 1"
                strokeDashoffset="1"
              />
            ))}

            <g ref={capsuleRef} transform="translate(120 320)">
              <circle r="12" fill="#7865FF" opacity="0.25" />
              <circle r="4" fill="#fff" />
            </g>

            <g fontFamily="IBM Plex Mono, monospace" fontSize="13" letterSpacing="2" fill="#9B9B9B">
              <text x="120" y="390" textAnchor="middle">REPORTED</text>
              <text x="405" y="315" textAnchor="middle">REVIEWED</text>
              <text x="760" y="150" textAnchor="middle">ASSIGNED</text>
              <text x="1080" y="320" textAnchor="middle">RESOLVED</text>
            </g>
          </svg>
        </div>

        <div className="grid gap-4 border-t border-white/10 pt-5 md:grid-cols-[auto_1fr_auto] md:items-end md:gap-10">
          <p ref={labelRef} className="caption-4 text-primary uppercase">
            Stage 01
          </p>
          <div key={active} className="animate-[leg-in_0.6s_cubic-bezier(0.2,0.7,0.1,1)]" aria-live="polite">
            <h3 ref={titleRef} className="title-2 text-white">Report</h3>
            <p ref={bodyRef} className="caption-5 mt-2 max-w-[38rem] text-[#9B9B9B]">
              The student explains the issue, chooses a location, and attaches a photo.
            </p>
          </div>
          <div className="flex gap-1.5" aria-hidden="true">
            {legs.map((_, i) => (
              <span
                key={i}
                ref={(el) => {
                  if (el) dotsRef.current[i] = el;
                }}
                className="h-1 w-8 rounded-full bg-white/15"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
