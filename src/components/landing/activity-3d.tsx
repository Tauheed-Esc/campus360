"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  ArrowUpRight,
  CheckCircle,
  ClipboardText,
  Wrench,
} from "@phosphor-icons/react/ssr";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { onFrame } from "@/lib/landing-scroll";
import { clamp, lerp, pinProgress, range, smoothstep } from "@/lib/landing-math";

const SECTION_VH = 300;
const TRACK_START = 0.06;
const TRACK_END = 0.86;

type ActivityEntry = {
  status: string;
  title: string;
  body: string;
  meta: string;
  icon: ReactNode;
};

const activity: ActivityEntry[] = [
  {
    status: "Reported",
    title: "Flickering lights in Lecture Hall A302",
    body: "A student report becomes a trackable case with an exact campus location.",
    meta: "Academic Block A · Electrical",
    icon: <ClipboardText size={20} aria-hidden="true" />,
  },
  {
    status: "Assigned",
    title: "Water leakage in Chemistry Lab",
    body: "The administrator routes the issue to the right maintenance department.",
    meta: "Science Complex · Lab Maintenance",
    icon: <ArrowUpRight size={20} aria-hidden="true" />,
  },
  {
    status: "In progress",
    title: "Wi-Fi connectivity in the hostel",
    body: "The assigned staff member records work notes as the repair moves forward.",
    meta: "Boys Hostel · IT Support",
    icon: <Wrench size={20} aria-hidden="true" />,
  },
  {
    status: "Resolved",
    title: "Blocked drain in Boys Hostel",
    body: "The work is completed and the student verifies the result on the timeline.",
    meta: "Boys Hostel · Plumbing",
    icon: <CheckCircle size={20} aria-hidden="true" />,
  },
];

export function Activity3D() {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const cardRefs = useRef<HTMLDivElement[]>([]);
  const dotRefs = useRef<HTMLSpanElement[]>([]);
  const packetRef = useRef<HTMLSpanElement>(null);
  const ringARef = useRef<HTMLDivElement>(null);
  const ringBRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const apply = (progress: number, isReduced = false) => {
      const intro = smoothstep(range(progress, 0, 0.08));
      const exit = isReduced ? 0 : smoothstep(range(progress, 0.94, 1));
      const step = progress * (activity.length - 1);
      const railHeight = railRef.current?.clientHeight ?? 0;

      root.style.backgroundColor = "#000000";

      if (stageRef.current) {
        stageRef.current.style.opacity = String(intro * (1 - exit));
        stageRef.current.style.transform = `perspective(1200px) rotateX(${lerp(10, 0, intro)}deg) translate3d(0, ${-exit * 4}vh, 0)`;
      }

      if (fillRef.current) {
        fillRef.current.style.transform = `scaleY(${progress})`;
      }
      if (packetRef.current) {
        packetRef.current.style.transform = `translate3d(-50%, ${progress * railHeight}px, 0)`;
      }

      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const offset = i - step;
        const focus = 1 - Math.min(1, Math.abs(offset));
        const direction = Math.sign(offset);

        card.style.transform = `translate3d(-50%, calc(-50% + ${offset * 132}px), ${lerp(-120, 90, focus)}px) rotateX(${offset * -7}deg) rotateY(${direction * 6}deg) scale(${lerp(0.86, 1, focus)})`;
        card.style.opacity = String(lerp(0.14, 1, focus));
        card.style.zIndex = String(Math.round(focus * 10));
      });

      if (ringARef.current) {
        ringARef.current.style.transform = `translate3d(-50%, -50%, -80px) rotateX(72deg) rotateZ(${progress * 190}deg)`;
      }
      if (ringBRef.current) {
        ringBRef.current.style.transform = `translate3d(-50%, -50%, -110px) rotateY(68deg) rotateZ(${-progress * 150}deg)`;
      }

      const activeIndex = clamp(Math.round(step), 0, activity.length - 1);
      const entry = activity[activeIndex];
      if (statusRef.current) statusRef.current.textContent = entry.status;
      if (titleRef.current) titleRef.current.textContent = entry.title;
      if (bodyRef.current) bodyRef.current.textContent = entry.body;
      if (percentRef.current) {
        percentRef.current.textContent = `${Math.round(progress * 100)}%`;
      }

      dotRefs.current.forEach((dot, i) => {
        dot.style.background = i <= activeIndex ? "#7865FF" : "rgba(255,255,255,0.15)";
      });
    };

    if (reduced) {
      apply(1, true);
      return;
    }

    let lastP = -1;
    return onFrame(() => {
      const { p, rect, vh } = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;
      const progress = smoothstep(range(p, TRACK_START, TRACK_END));
      apply(progress);
    });
  }, [reduced]);

  return (
    <section
      ref={rootRef}
      id="activity"
      aria-labelledby="activity-title"
      className="relative overflow-hidden bg-black"
      style={{ height: `${SECTION_VH}svh` }}
    >
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden px-4 py-14 text-center sm:px-6">
        <div className="relative z-10 max-w-2xl">
          <p className="caption-3 uppercase tracking-widest text-primary">Activity log</p>
          <h2 id="activity-title" className="heading-5 mt-4 text-white">
            Every update, on the record.
          </h2>
          <p className="caption-5 mx-auto mt-4 max-w-lg leading-relaxed text-[#9B9B9B]">
            Follow one complaint through the whole workflow. Each handoff is visible to the people who need it.
          </p>
        </div>

        <div
          ref={stageRef}
          aria-hidden="true"
          className="relative mt-5 h-[22rem] w-full max-w-5xl opacity-0 will-change-transform sm:mt-8 sm:h-[30rem]"
          style={{ transformStyle: "preserve-3d" }}
        >
          <div
            ref={ringARef}
            className="absolute left-1/2 top-1/2 size-[20rem] rounded-full border border-white/10 sm:size-[30rem]"
            style={{ transformStyle: "preserve-3d" }}
          />
          <div
            ref={ringBRef}
            className="absolute left-1/2 top-1/2 size-[15rem] rounded-full border border-white/10 sm:size-[23rem]"
            style={{ transformStyle: "preserve-3d" }}
          />

          <div
            ref={railRef}
            className="absolute left-1/2 top-[12%] h-[76%] w-px -translate-x-1/2 bg-white/10"
          >
            <span
              ref={fillRef}
              className="absolute inset-x-0 top-0 h-full origin-top bg-primary"
              style={{ transform: "scaleY(0)" }}
            />
            <span
              ref={packetRef}
              className="absolute left-1/2 top-0 z-20 flex size-4 -translate-x-1/2 items-center justify-center rounded-full border border-primary/50 bg-[#181818] shadow-[0_0_0_6px_rgba(120,101,255,0.08)] will-change-transform"
            >
              <span className="size-1.5 rounded-full bg-primary" />
            </span>
          </div>

          {activity.map((entry, i) => (
            <div
              key={entry.status}
              ref={(el) => {
                if (el) cardRefs.current[i] = el;
              }}
              className="surface absolute left-1/2 top-1/2 w-[13rem] rounded-2xl p-3 text-left will-change-transform sm:w-[17rem] sm:p-4"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="flex items-center gap-2">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#313131] text-primary">
                  {entry.icon}
                </span>
                <span className="caption-4 text-white">{entry.status}</span>
              </div>
              <p className="title-5 mt-3 text-white sm:mt-4">{entry.title}</p>
              <p className="caption-5 mt-2 line-clamp-2 leading-relaxed text-[#9B9B9B]">
                {entry.body}
              </p>
              <div className="mt-3 h-px bg-white/10 sm:mt-4" />
              <p className="caption-5 mt-3 text-[#9B9B9B] sm:mt-4">{entry.meta}</p>
            </div>
          ))}
        </div>

        <div className="relative z-10 mt-2 max-w-2xl">
          <p className="caption-4 uppercase tracking-widest text-primary" ref={statusRef}>
            Reported
          </p>
          <h3 ref={titleRef} className="title-2 mt-2 text-white">
            Flickering lights in Lecture Hall A302
          </h3>
          <p ref={bodyRef} className="caption-5 mt-2 text-[#9B9B9B]">
            A student report becomes a trackable case with an exact campus location.
          </p>
        </div>

        <div className="relative z-10 mt-5 flex items-center gap-3 font-mono caption-5 uppercase text-[#9B9B9B]">
          <span className="flex gap-1.5" aria-hidden="true">
            {activity.map((entry, i) => (
              <span
                key={entry.status}
                ref={(el) => {
                  if (el) dotRefs.current[i] = el;
                }}
                className="h-1 w-7 rounded-full bg-white/15"
              />
            ))}
          </span>
          <span className="h-px w-10 bg-white/10" />
          <span ref={percentRef}>0%</span>
        </div>
      </div>
    </section>
  );
}
