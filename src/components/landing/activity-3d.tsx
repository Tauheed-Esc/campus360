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

const SECTION_VH = 260;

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

    const apply = (progress: number) => {
      const intro = smoothstep(range(progress, 0.02, 0.16));
      const exit = smoothstep(range(progress, 0.9, 1));
      const turn = progress * (activity.length - 1);

      root.style.backgroundColor = "#000000";

      if (stageRef.current) {
        stageRef.current.style.opacity = String(intro * (1 - exit));
        stageRef.current.style.transform = `perspective(1200px) rotateX(${lerp(12, 0, intro)}deg) rotateY(${-turn * 90}deg) translate3d(0, ${-exit * 5}vh, 0)`;
      }

      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        let offset = i - turn;
        while (offset > 2) offset -= 4;
        while (offset < -2) offset += 4;
        const focus = 1 - Math.min(1, Math.abs(offset));

        card.style.transform = `translate3d(-50%, -50%, ${lerp(-80, 120, focus)}px) rotateY(${i * 90}deg) translateZ(220px) translateY(${offset * 12}px) scale(${lerp(0.88, 1, focus)})`;
        card.style.opacity = String(lerp(0.16, 1, focus));
        card.style.zIndex = String(Math.round(focus * 10));
      });

      if (ringARef.current) {
        ringARef.current.style.transform = `translate3d(-50%, -50%, -60px) rotateX(70deg) rotateZ(${progress * 210}deg)`;
      }
      if (ringBRef.current) {
        ringBRef.current.style.transform = `translate3d(-50%, -50%, -90px) rotateY(68deg) rotateZ(${-progress * 170}deg)`;
      }
      if (packetRef.current) {
        packetRef.current.style.transform = `translate3d(${lerp(-7.5, 7.5, progress)}rem, 0, 0)`;
      }

      const activeIndex = Math.round(turn);
      const entry = activity[activeIndex];
      if (statusRef.current) statusRef.current.textContent = entry.status;
      if (titleRef.current) titleRef.current.textContent = entry.title;
      if (bodyRef.current) bodyRef.current.textContent = entry.body;
      if (percentRef.current) percentRef.current.textContent = `${Math.round(progress * 100)}%`;

      dotRefs.current.forEach((dot, i) => {
        dot.style.background = i <= activeIndex ? "#7865FF" : "rgba(255,255,255,0.15)";
      });
    };

    if (reduced) {
      apply(0);
      return;
    }

    let lastP = -1;
    return onFrame(() => {
      const { p, rect, vh } = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;
      apply(clamp(p));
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
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden px-4 py-16 text-center sm:px-6">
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
          className="relative mt-6 h-[22rem] w-full max-w-5xl opacity-0 will-change-transform sm:mt-10 sm:h-[30rem]"
          style={{ transformStyle: "preserve-3d" }}
        >
          <div
            ref={ringARef}
            className="absolute left-1/2 top-1/2 size-[24rem] rounded-full border border-white/10 sm:size-[32rem]"
            style={{ transformStyle: "preserve-3d" }}
          />
          <div
            ref={ringBRef}
            className="absolute left-1/2 top-1/2 size-[18rem] rounded-full border border-white/10 sm:size-[26rem]"
            style={{ transformStyle: "preserve-3d" }}
          />

          <div className="absolute bottom-4 left-1/2 h-px w-[16rem] -translate-x-1/2 bg-white/10 sm:w-[22rem]">
            <span className="absolute left-1/2 top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/20" />
            <span className="absolute right-0 top-1/2 size-1 -translate-y-1/2 rounded-full bg-white/20" />
          </div>

          {activity.map((entry, i) => (
            <div
              key={entry.status}
              ref={(el) => {
                if (el) cardRefs.current[i] = el;
              }}
              className="surface absolute left-1/2 top-1/2 w-[14rem] rounded-2xl p-4 text-left will-change-transform sm:w-[18rem]"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-[#313131] text-primary">
                  {entry.icon}
                </span>
                <span className="caption-4 text-white">{entry.status}</span>
              </div>
              <p className="title-5 mt-4 text-white">{entry.title}</p>
              <p className="caption-5 mt-2 leading-relaxed text-[#9B9B9B]">{entry.body}</p>
              <div className="mt-4 h-px bg-white/10" />
              <p className="caption-5 mt-4 text-[#9B9B9B]">{entry.meta}</p>
            </div>
          ))}

          <span
            ref={packetRef}
            className="absolute bottom-0 left-1/2 z-20 flex size-4 -translate-x-1/2 items-center justify-center rounded-full border border-primary/40 bg-[#181818] shadow-[0_0_0_6px_rgba(120,101,255,0.08)] will-change-transform"
          >
            <span className="size-1.5 rounded-full bg-primary" />
          </span>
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

        <div className="relative z-10 mt-6 flex items-center gap-3 font-mono caption-5 uppercase text-[#9B9B9B]">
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
