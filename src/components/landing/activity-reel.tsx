"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, CheckCircle, ClockCounterClockwise, Wrench } from "@phosphor-icons/react/ssr";
import { onFrame } from "@/lib/landing-scroll";
import { clamp, pinProgress, range, smoothstep } from "@/lib/landing-math";

const SECTION_VH = 220;

const activity = [
  {
    tag: "Reported",
    title: "Flickering lights in Lecture Hall A302",
    body: "A student report becomes a trackable case with an exact campus location.",
    meta: "Academic Block A · Electrical",
    icon: ClockCounterClockwise,
    status: "Reported",
  },
  {
    tag: "Assigned",
    title: "Water leakage in Chemistry Lab",
    body: "The administrator routes the issue to the right maintenance department.",
    meta: "Science Complex · Lab Maintenance",
    icon: ArrowUpRight,
    status: "Assigned",
  },
  {
    tag: "In progress",
    title: "Wi-Fi connectivity in the hostel",
    body: "The assigned staff member records work notes as the repair moves forward.",
    meta: "Boys Hostel · IT Support",
    icon: Wrench,
    status: "In progress",
  },
  {
    tag: "Resolved",
    title: "Blocked drain in Boys Hostel",
    body: "The work is completed and the student verifies the result on the timeline.",
    meta: "Boys Hostel · Plumbing",
    icon: CheckCircle,
    status: "Resolved",
  },
];

export function ActivityReel() {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const cardRefs = useRef<HTMLLIElement[]>([]);
  const imgRefs = useRef<HTMLDivElement[]>([]);
  const barRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let lastP = -1;
    return onFrame(() => {
      const root = rootRef.current;
      const track = trackRef.current;
      if (!root || !track) return;
      const { p, rect, vh } = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const vw = window.innerWidth;
      const k = smoothstep(range(p, 0.02, 0.98));
      const travel = Math.max(0, track.offsetLeft + track.scrollWidth - vw * 0.9);
      track.style.transform = `translate3d(${-k * travel}px, 0, 0)`;

      let nearest = 0;
      let best = Infinity;
      cardRefs.current.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const off = (r.left + r.width / 2 - vw * 0.62) / vw;
        const amount = clamp(Math.abs(off) * 1.7);
        card.style.opacity = String(1 - amount * 0.6);
        card.style.transform = `scale(${1 - amount * 0.06})`;
        imgRefs.current[i].style.transform = `translate3d(${off * -44}px, 0, 0) scale(1.08)`;
        if (Math.abs(off) < best) {
          best = Math.abs(off);
          nearest = i;
        }
      });

      barRef.current!.style.transform = `scaleX(${k})`;
      countRef.current!.textContent = `0${nearest + 1}`;
    });
  }, []);

  return (
    <section
      ref={rootRef}
      id="activity"
      aria-labelledby="activity-title"
      className="relative overflow-hidden bg-[#181818]"
      style={{ height: `${SECTION_VH}svh` }}
    >
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-16 md:flex-row md:items-center md:pt-0">
        <div className="relative z-10 shrink-0 px-4 sm:px-6 md:w-[30vw] md:pl-[6vw] md:pr-8">
          <p className="caption-3 uppercase tracking-widest text-primary">Activity log</p>
          <h2 id="activity-title" className="heading-5 mt-4 text-white">
            Every update, on the record.
          </h2>
          <p className="body-6 mt-4 max-w-[24rem] text-[#9B9B9B]">
            Follow one complaint through the whole workflow. Each handoff is visible to the people who need it.
          </p>
          <div className="mt-8 flex items-center gap-4 font-mono caption-5 text-[#9B9B9B] uppercase max-md:hidden">
            <span>
              <span ref={countRef} className="text-white">01</span> / 0{activity.length}
            </span>
            <span className="relative h-px w-28 bg-white/15">
              <span
                ref={barRef}
                className="absolute inset-0 origin-left bg-primary"
                style={{ transform: "scaleX(0)" }}
              />
            </span>
          </div>
        </div>

        <ol
          ref={trackRef}
          className="mt-8 flex gap-4 pl-4 will-change-transform sm:pl-6 md:mt-0 md:gap-6 md:pl-0"
        >
          {activity.map((entry, i) => (
            <li
              key={entry.title}
              ref={(el) => {
                if (el) cardRefs.current[i] = el;
              }}
              className="w-[74vw] shrink-0 origin-bottom sm:w-[44vw] md:w-[clamp(16rem,23vw,22rem)]"
            >
              <article className="surface h-full rounded-2xl p-2">
                <div
                  ref={(el) => {
                    if (el) imgRefs.current[i] = el;
                  }}
                  className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-lg bg-[#0B0B0B] will-change-transform"
                  aria-hidden="true"
                >
                  <div className="absolute inset-0 opacity-40">
                    <svg viewBox="0 0 400 500" className="size-full" preserveAspectRatio="xMidYMid slice">
                      <g stroke="#313131" fill="none" strokeWidth="1">
                        {Array.from({ length: 9 }, (_, k) => (
                          <line key={`a${k}`} x1="0" y1={k * 62} x2="400" y2={k * 62} />
                        ))}
                        {Array.from({ length: 7 }, (_, k) => (
                          <line key={`b${k}`} x1={k * 66} y1="0" x2={k * 66} y2="500" />
                        ))}
                      </g>
                      <circle cx="200" cy="230" r="96" fill="#181818" stroke="#313131" strokeWidth="2" />
                      <circle cx="200" cy="230" r="44" fill="#272727" />
                    </svg>
                  </div>
                  <entry.icon size={56} className="relative text-primary" aria-hidden="true" />
                  <span className="caption-5 absolute left-3 top-3 rounded-[3px] bg-black/70 px-2 py-1 uppercase backdrop-blur">
                    {entry.tag}
                  </span>
                </div>
                <div className="px-3 pb-3 pt-4">
                  <p className="caption-5 text-primary">{entry.status}</p>
                  <h3 className="title-4 mt-2 text-white">{entry.title}</h3>
                  <p className="caption-5 mt-3 leading-relaxed text-[#9B9B9B]">{entry.body}</p>
                  <p className="caption-5 mt-4 text-[#9B9B9B]/70">{entry.meta}</p>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
