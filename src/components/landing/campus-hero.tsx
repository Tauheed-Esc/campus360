"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ArrowDown, CheckCircle, ClipboardText, Wrench } from "@phosphor-icons/react/ssr";
import { onFrame } from "@/lib/landing-scroll";
import { easeOutCubic, lerp, pinProgress, range, smoothstep } from "@/lib/landing-math";

const STAGE_VH = 260;

type Layer = "grid" | "campus" | "pins" | "panel" | "foreground";

type Mote = { x: number; y: number; r: number; s: number; a: number };

export function CampusHero() {
  const rootRef = useRef<HTMLElement>(null);
  const layerRefs = useRef<Partial<Record<Layer, HTMLDivElement>>>({});
  const veilRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const clockRef = useRef<HTMLParagraphElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const scanRef = useRef<HTMLSpanElement>(null);
  const lensRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const sync = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let seed = 17;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const motes: Mote[] = Array.from({ length: 120 }, () => ({
      x: rand(),
      y: rand(),
      r: 0.5 + rand() * 1.5,
      s: 0.3 + rand(),
      a: 0.2 + rand() * 0.5,
    }));
    let lastP = -1;

    const set = (name: Layer, y: number, opacity = 1, scale = 1) => {
      const el = layerRefs.current[name];
      if (!el) return;
      el.style.transform = `translate3d(0, ${y}vh, 0) scale(${scale})`;
      el.style.opacity = String(opacity);
    };

    return onFrame((time) => {
      const root = rootRef.current;
      if (!root) return;
      const { p, rect } = pinProgress(root);
      if (rect.bottom < 0) return;

      const veil = 1 - range(p, 0, 0.18);
      if (veil > 0.001) {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const dpr = canvas.width / Math.max(1, w);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "#D8DEE8";
        for (const m of motes) {
          m.x = (m.x + 0.00035 * m.s) % 1;
          m.y = (m.y - 0.00022 * m.s + 1) % 1;
          ctx.globalAlpha = m.a * veil;
          ctx.beginPath();
          ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      veilRef.current!.style.opacity = String(veil);
      canvas.style.opacity = String(veil);
      scanRef.current!.style.transform = `scaleX(${1 - veil})`;
      lensRef.current!.textContent = veil > 0.02 ? `DUST ${Math.round(veil * 100)}%` : "VIEW CLEAR";

      const settle = easeOutCubic(range(p, 0.04, 0.5));
      const exit = smoothstep(range(p, 0.8, 0.98));

      set("grid", lerp(6, 0, settle) - exit * 26, 0.35 + settle * 0.25);
      set("campus", lerp(12, 0, settle) - exit * 34);
      const pinsIn = easeOutCubic(range(p, 0.08, 0.34));
      const panelIn = easeOutCubic(range(p, 0.12, 0.42));
      set("pins", lerp(10, 0, pinsIn) - exit * 42, pinsIn);
      set("panel", lerp(18, 0, panelIn) - exit * 54, panelIn);
      const cardsIn = easeOutCubic(range(p, 0.28, 0.58));
      set("foreground", lerp(32, 0, cardsIn) - exit * 68, cardsIn);

      const titleIn = easeOutCubic(range(p, 0.1, 0.26));
      const titleOut = range(p, 0.42, 0.55);
      const titleVisible = titleIn * (1 - titleOut);
      const title = titleRef.current!;
      title.style.opacity = String(titleVisible);
      title.style.letterSpacing = `${lerp(0.12, 0.04, titleIn)}em`;
      title.style.transform = `translate3d(0, ${-p * 5}vh, 0)`;

      // Fade the location pins while the dashboard or title is readable.
      layerRefs.current.pins!.style.opacity = String(
        pinsIn * (1 - panelIn) * (1 - titleVisible)
      );

      hudRef.current!.style.opacity = String(
        range(p, 0.02, 0.1) *
          (1 - panelIn) *
          (1 - titleVisible) *
          (1 - range(p, 0.62, 0.74))
      );
      const seconds = Math.floor(p * 5400);
      clockRef.current!.textContent = `T+ ${String(Math.floor(seconds / 3600)).padStart(2, "0")}:${String(Math.floor((seconds % 3600) / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
      progressRef.current!.textContent = `${Math.round(range(p, 0.04, 0.5) * 100)}%`;
    });
  }, []);

  const layer = (name: Layer, content: ReactNode, className = "") => (
    <div
      key={name}
      ref={(el) => {
        if (el) layerRefs.current[name] = el;
      }}
      className={`absolute inset-0 will-change-transform ${className}`}
      aria-hidden="true"
    >
      {content}
    </div>
  );

  return (
    <section
      id="top"
      ref={rootRef}
      aria-label="Campus360 overview"
      className="relative bg-black"
      style={{ height: `${STAGE_VH}svh` }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-black text-white">
        {layer(
          "grid",
          <div className="absolute inset-0 opacity-40">
            <svg viewBox="0 0 1200 700" className="size-full" preserveAspectRatio="xMidYMid slice">
              <g stroke="#313131" strokeWidth="1" fill="none">
                {Array.from({ length: 14 }, (_, i) => (
                  <line key={`v${i}`} x1={i * 92} y1="0" x2={i * 92 + 120} y2="700" />
                ))}
                {Array.from({ length: 9 }, (_, i) => (
                  <line key={`h${i}`} x1="0" y1={i * 88} x2="1200" y2={i * 88 + 40} />
                ))}
              </g>
            </svg>
          </div>
        )}

        {layer(
          "campus",
          <div className="absolute inset-x-0 bottom-[8%] h-[62%]">
            <svg viewBox="0 0 1200 420" className="size-full" preserveAspectRatio="none">
              <path d="M0 420V270h120V190h90v80h110V120h130v150h120V210h110v60h120V150h140v120h120V220h140v200Z" fill="#181818" stroke="#313131" strokeWidth="2" />
              <g fill="#272727">
                <rect x="330" y="150" width="110" height="18" />
                <rect x="330" y="190" width="110" height="18" />
                <rect x="670" y="180" width="100" height="16" />
                <rect x="670" y="220" width="100" height="16" />
                <rect x="930" y="180" width="90" height="16" />
              </g>
              <g stroke="#7865FF" strokeWidth="2" opacity="0.6">
                <path d="M60 300h260M420 250h220M700 290h260" />
              </g>
            </svg>
          </div>
        )}

        {layer(
          "pins",
          <div className="absolute inset-0 hidden sm:block">
            <Pin top="38%" left="18%" label="Electrical" tone="violet" />
            <Pin top="52%" left="56%" label="Plumbing" tone="cyan" />
            <Pin top="30%" left="70%" label="IT Support" tone="green" />
          </div>
        )}

        {layer(
          "panel",
          <div className="absolute left-1/2 top-[13%] hidden w-[min(90vw,42rem)] -translate-x-1/2 sm:block">
            <div className="surface rounded-2xl p-2">
              <div className="surface-raised rounded-lg p-4 lg:p-5">
                <div className="flex items-center justify-between border-b border-white/5 pb-3 lg:pb-4">
                  <div>
                    <p className="title-4">Live campus overview</p>
                    <p className="caption-5 mt-1 text-[#9B9B9B]">KITSW Main Campus · demonstration data</p>
                  </div>
                  <span className="caption-5 rounded-full bg-[#313131] px-3 py-1">Demo</span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 lg:mt-5">
                  <Metric label="Reports" value="10" />
                  <Metric label="Departments" value="06" />
                  <Metric label="Portals" value="03" />
                </div>
                <div className="mt-4 flex items-center gap-3 rounded-lg border border-white/5 bg-[#181818] p-3 lg:mt-5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#313131]">
                    <ClipboardText size={18} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="caption-4 truncate">Flickering lights in Lecture Hall A302</p>
                    <p className="caption-5 mt-1 truncate text-[#9B9B9B]">Reported · Electrical · Academic Block A</p>
                  </div>
                  <CheckCircle size={18} className="text-primary" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="absolute inset-x-0 top-[13%] px-4 sm:hidden" aria-hidden="true">
          <div className="surface mx-auto max-w-sm rounded-2xl p-2">
            <div className="surface-raised rounded-xl p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="caption-4 text-white">Live campus overview</p>
                  <p className="caption-5 mt-1 text-[#9B9B9B]">KITSW · demonstration data</p>
                </div>
                <span className="caption-5 rounded-full bg-[#313131] px-2.5 py-1 text-white">Live</span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <MobileMetric label="Reports" value="10" />
                <MobileMetric label="Depts" value="06" />
                <MobileMetric label="Portals" value="03" />
              </div>
              <div className="mt-3 flex items-center gap-2 border-t border-white/5 pt-3">
                <span className="flex size-7 items-center justify-center rounded-lg bg-[#313131]">
                  <ClipboardText size={14} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="caption-5 truncate text-white">Flickering lights in Lecture Hall A302</p>
                  <p className="caption-5 mt-0.5 truncate text-[#9B9B9B]">Reported · Electrical</p>
                </div>
                <CheckCircle size={14} className="text-primary" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>

        <div
          ref={titleRef}
          className="pointer-events-none absolute inset-x-0 top-[44%] px-4 text-center sm:top-[54%] sm:px-6"
          style={{ opacity: 0 }}
        >
          <h1 className="heading-5 text-white text-balance md:heading-4 lg:heading-3">
            EVERY ISSUE.
            <br />
            ONE CLEAR PATH.
          </h1>
          <p className="caption-4 mt-4 text-[#9B9B9B]">Report, assign, resolve, verify</p>
        </div>

        {layer(
          "foreground",
          <div className="absolute inset-x-0 bottom-[16%] mx-auto grid max-w-5xl grid-cols-3 gap-2 px-3 sm:bottom-[4%] sm:px-6">
            <ForegroundCard
              icon={<ClipboardText size={18} aria-hidden="true" />}
              title="Report"
              meta="Student submits the issue"
            />
            <ForegroundCard
              icon={<Wrench size={18} aria-hidden="true" />}
              title="Assign"
              meta="Team accepts the work"
            />
            <ForegroundCard
              icon={<CheckCircle size={18} aria-hidden="true" />}
              title="Verify"
              meta="Student confirms the fix"
            />
          </div>
        )}

        <div
          ref={veilRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#131209]"
        >
          <div className="absolute inset-0 flex items-center justify-center px-5">
            <div className="w-full max-w-sm text-center">
              <div className="surface mx-auto flex size-14 items-center justify-center rounded-full">
                <svg viewBox="0 0 48 48" className="size-8 text-primary" fill="none" aria-hidden="true">
                  <circle cx="24" cy="24" r="18" stroke="currentColor" strokeOpacity="0.35" />
                  <circle cx="24" cy="24" r="11" stroke="currentColor" strokeOpacity="0.7" />
                  <circle cx="24" cy="24" r="3" fill="currentColor" />
                  <path d="M24 2v6M24 40v6M2 24h6M40 24h6" stroke="currentColor" strokeLinecap="round" />
                </svg>
              </div>
              <p className="caption-4 mt-6 uppercase tracking-[0.22em] text-[#9B9B9B]">
                Lens calibration · KITSW 01
              </p>
              <p className="heading-6 mt-3 text-white">Clear the view to begin</p>
              <p className="caption-5 mt-3 leading-relaxed text-[#9B9B9B]">
                Scroll slowly. The campus feed resolves as the dust leaves the lens.
              </p>
              <div className="mx-auto mt-7 h-px w-full max-w-xs bg-white/10">
                <span
                  ref={scanRef}
                  className="block h-px origin-left bg-primary"
                  style={{ transform: "scaleX(0)" }}
                />
              </div>
              <div className="mx-auto mt-3 flex max-w-xs justify-between font-mono caption-5 uppercase text-[#9B9B9B]">
                <span ref={lensRef}>DUST 100%</span>
                <span>Campus feed</span>
              </div>
            </div>
          </div>
          <div className="absolute bottom-6 left-4 flex items-center gap-2 caption-5 uppercase tracking-[0.2em] text-[#9B9B9B] sm:bottom-8 sm:left-1/2 sm:-translate-x-1/2">
            <span>Scroll</span>
            <ArrowDown size={16} className="animate-bounce text-primary motion-reduce:animate-none" aria-hidden="true" />
          </div>
        </div>
        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />

        <div
          ref={hudRef}
          aria-hidden="true"
          className="brackets pointer-events-none absolute inset-4 hidden font-mono text-[0.625rem] tracking-[0.14em] text-[#9B9B9B] uppercase sm:inset-6 sm:block"
          style={{ opacity: 0 }}
        >
          <div className="absolute left-3 top-16 space-y-1 md:left-4 md:top-20">
            <p ref={clockRef}>T+ 00:00:00</p>
            <p className="text-[#9B9B9B]/60">Mission clock</p>
          </div>
          <div className="absolute right-3 top-16 space-y-1 text-right md:right-4 md:top-20">
            <p>
              Reveal <span ref={progressRef} className="text-primary">0%</span>
            </p>
            <p className="text-[#9B9B9B]/60">Campus view</p>
          </div>
          <div className="absolute bottom-3 left-3 md:bottom-4 md:left-4">KITSW · 17.98°N 79.54°E</div>
          <div className="absolute bottom-3 right-3 md:bottom-4 md:right-4">Demo workspace</div>
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="surface rounded-lg p-3">
      <p className="caption-5 text-[#9B9B9B]">{label}</p>
      <p className="title-1 mt-1">{value}</p>
    </div>
  );
}

function MobileMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="surface rounded-lg px-2 py-2 text-center">
      <p className="caption-5 text-[#9B9B9B]">{label}</p>
      <p className="title-4 mt-1 text-white">{value}</p>
    </div>
  );
}

function Pin({
  top,
  left,
  label,
  tone,
}: {
  top: string;
  left: string;
  label: string;
  tone: "violet" | "cyan" | "green";
}) {
  const color =
    tone === "violet" ? "#7865FF" : tone === "cyan" ? "#00D4FF" : "#22C98B";
  return (
    <div className="absolute flex items-center gap-2" style={{ top, left }}>
      <span className="relative flex size-3">
        <span className="absolute inline-flex size-full animate-ping rounded-full opacity-30 motion-reduce:animate-none" style={{ background: color }} />
        <span className="relative inline-flex size-3 rounded-full" style={{ background: color }} />
      </span>
      <span className="caption-5 rounded-full border border-white/5 bg-[#181818] px-2 py-1 text-white">{label}</span>
    </div>
  );
}

function ForegroundCard({
  icon,
  title,
  meta,
}: {
  icon: ReactNode;
  title: string;
  meta: string;
}) {
  return (
    <div className="surface flex items-center gap-2 rounded-xl p-2 sm:gap-3 sm:p-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#313131] text-primary sm:size-9">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="caption-4 block truncate sm:title-4">{title}</span>
        <span className="caption-5 mt-1 hidden truncate text-[#9B9B9B] sm:block">{meta}</span>
      </span>
    </div>
  );
}
