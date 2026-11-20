"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, CheckCircle, Wrench } from "@phosphor-icons/react/ssr";
import { onFrame } from "@/lib/landing-scroll";
import { clamp, easeOutCubic, lerp, pinProgress, range } from "@/lib/landing-math";

const SECTION_VH = 190;

const routeNodes = [
  { x: 120, y: 132, label: "Review", icon: CheckCircle },
  { x: 290, y: 68, label: "Assign", icon: ArrowRight },
  { x: 470, y: 132, label: "Dispatch", icon: Wrench },
];

export function WorkflowHandoff() {
  const rootRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const routeRef = useRef<SVGSVGElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const packetRef = useRef<SVGGElement>(null);
  const nodeRefs = useRef<SVGGElement[]>([]);
  const labelRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let lastP = -1;

    return onFrame(() => {
      const root = rootRef.current;
      if (!root) return;
      const { p, rect, vh } = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const vw = window.innerWidth;
      const travel = easeOutCubic(range(p, 0.12, 0.7));
      const exit = easeOutCubic(range(p, 0.82, 1));
      const intro = easeOutCubic(range(p, 0, 0.12));

      const card = cardRef.current!;
      const shift = vw < 768 ? 0 : lerp(0, 64, travel);
      card.style.transform = `translate3d(${shift}px, ${lerp(18, -28, travel)}px, 0) scale(${lerp(1, 0.84, travel)})`;
      card.style.opacity = String(intro * (1 - exit * 0.55));

      const route = routeRef.current!;
      route.style.opacity = String(intro * (1 - exit * 0.7));
      route.style.transform = `translate3d(${lerp(48, 0, travel)}px, 0, 0)`;

      const path = lineRef.current!;
      path.style.strokeDashoffset = String(1 - travel);

      const total = path.getTotalLength();
      const point = path.getPointAtLength(total * travel);
      packetRef.current!.setAttribute("transform", `translate(${point.x} ${point.y})`);
      packetRef.current!.style.opacity = String(travel > 0.02 ? 1 : 0);

      nodeRefs.current.forEach((node, index) => {
        const start = 0.22 + index * 0.22;
        const active = easeOutCubic(range(travel, start, start + 0.16));
        node.style.opacity = String(active);
        node.style.transform = `translate(${lerp(routeNodes[index].x - 12, routeNodes[index].x, active)}px, ${routeNodes[index].y}px) scale(${lerp(0.8, 1, active)})`;
        node.style.transformOrigin = `${routeNodes[index].x}px ${routeNodes[index].y}px`;
      });

      const text = labelRef.current!;
      const textIn = easeOutCubic(range(travel, 0.35, 0.8));
      text.style.opacity = String(textIn * (1 - exit));
      text.style.transform = `translate3d(0, ${lerp(16, 0, textIn)}px, 0)`;
      barRef.current!.style.transform = `scaleX(${travel})`;
    });
  }, []);

  return (
    <section
      ref={rootRef}
      id="handoff"
      aria-labelledby="handoff-title"
      className="relative overflow-hidden bg-black"
      style={{ height: `${SECTION_VH}svh` }}
    >
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden px-4 sm:px-6 md:px-[6vw]">
        <div className="mx-auto w-full max-w-5xl">
          <div className="flex items-center gap-3 font-mono caption-5 uppercase text-[#9B9B9B]">
            <span>Handoff</span>
            <span className="h-px flex-1 bg-white/10" />
            <span>COMP-2024-006</span>
          </div>

          <div className="relative mt-8 grid items-center gap-8 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-12">
            <div
              ref={cardRef}
              className="surface mx-auto w-full max-w-md rounded-2xl p-2 will-change-transform"
              style={{ opacity: 0 }}
            >
              <div className="surface-raised rounded-lg p-5">
                <div className="flex items-center justify-between">
                  <span className="caption-5 rounded-full bg-[#313131] px-3 py-1 uppercase">Reported</span>
                  <span className="caption-5 text-[#9B9B9B]">12 min ago</span>
                </div>
                <h3 className="title-3 mt-5 text-white">Water leakage in Chemistry Lab</h3>
                <p className="caption-5 mt-3 leading-relaxed text-[#9B9B9B]">
                  Ceiling leak reported during practical hours. Location, category, and image are attached.
                </p>
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <div className="surface rounded-lg p-3">
                    <p className="caption-5 text-[#9B9B9B]">Building</p>
                    <p className="caption-4 mt-1 text-white">Science Complex</p>
                  </div>
                  <div className="surface rounded-lg p-3">
                    <p className="caption-5 text-[#9B9B9B]">Priority</p>
                    <p className="caption-4 mt-1 text-white">High</p>
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="caption-5 text-[#9B9B9B]">Student</span>
                  <span className="caption-4 text-white">Ananya Iyer</span>
                </div>
              </div>
            </div>

            <div ref={routeRef} className="w-full will-change-transform" style={{ opacity: 0 }}>
              <svg viewBox="0 0 560 190" className="h-auto w-full" role="img" aria-label="A complaint packet moving through review, assignment, and dispatch.">
                <path
                  d="M40 132 C 120 160, 210 150, 290 68 S 420 40, 500 132"
                  fill="none"
                  stroke="#313131"
                  strokeWidth="2"
                />
                <path
                  ref={lineRef}
                  d="M40 132 C 120 160, 210 150, 290 68 S 420 40, 500 132"
                  fill="none"
                  stroke="#7865FF"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="1 1"
                  strokeDashoffset="1"
                />

                {routeNodes.map((node, index) => (
                  <g
                    key={node.label}
                    ref={(el) => {
                      if (el) nodeRefs.current[index] = el;
                    }}
                    style={{ opacity: 0 }}
                  >
                    <circle cx={node.x} cy={node.y} r="18" fill="#181818" stroke="#7865FF" strokeOpacity="0.5" />
                    <circle cx={node.x} cy={node.y} r="4" fill="#7865FF" />
                    <text
                      x={node.x}
                      y={node.y + 36}
                      textAnchor="middle"
                      fontFamily="IBM Plex Mono, monospace"
                      fontSize="11"
                      letterSpacing="2"
                      fill="#9B9B9B"
                    >
                      {node.label}
                    </text>
                  </g>
                ))}

                <g ref={packetRef} style={{ opacity: 0 }}>
                  <rect x="-10" y="-10" width="20" height="20" rx="5" fill="#7865FF" fillOpacity="0.25" stroke="#7865FF" />
                  <circle r="3.5" fill="#fff" />
                </g>
              </svg>
            </div>
          </div>

          <div
            ref={labelRef}
            className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-5 md:flex-row md:items-center md:justify-between"
            style={{ opacity: 0 }}
          >
            <div>
              <h2 id="handoff-title" className="heading-6 text-white">
                A report becomes a route.
              </h2>
              <p className="caption-5 mt-2 text-[#9B9B9B]">
                Context travels with the case, so the right team starts with the full picture.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="caption-5 text-[#9B9B9B] uppercase">Routing</span>
              <span className="relative h-px w-28 bg-white/10">
                <span ref={barRef} className="absolute inset-0 origin-left bg-primary" style={{ transform: "scaleX(0)" }} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
