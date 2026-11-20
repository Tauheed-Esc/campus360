"use client";

import { useEffect, useRef } from "react";
import { CheckCircle, ClipboardText, Wrench } from "@phosphor-icons/react/ssr";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { onFrame } from "@/lib/landing-scroll";
import { lerp, pinProgress, range, smoothstep } from "@/lib/landing-math";

const SECTION_VH = 190;

export function HandoffBridge() {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const packetRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLSpanElement>(null);
  const ringARef = useRef<HTMLDivElement>(null);
  const ringBRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const setStatic = () => {
      root.style.backgroundColor = "#000000";
      if (stageRef.current) {
        stageRef.current.style.opacity = "1";
        stageRef.current.style.transform = "none";
      }
      if (sourceRef.current) {
        sourceRef.current.style.transform =
          "translate3d(-6%, 6%, -60px) rotateY(22deg)";
        sourceRef.current.style.opacity = "0.65";
      }
      if (targetRef.current) {
        targetRef.current.style.transform =
          "translate3d(6%, -6%, 40px) rotateY(-22deg)";
        targetRef.current.style.opacity = "1";
      }
      if (coreRef.current) coreRef.current.style.transform = "rotateY(24deg) rotateX(-12deg)";
      if (packetRef.current) {
        packetRef.current.style.transform = "translate3d(190px, -18px, 90px) rotateY(24deg)";
        packetRef.current.style.opacity = "1";
      }
      if (beamRef.current) beamRef.current.style.transform = "scaleX(1)";
      if (statusRef.current) statusRef.current.textContent = "ASSIGNED";
      if (percentRef.current) percentRef.current.textContent = "100%";
    };

    if (reduced) {
      setStatic();
      return;
    }

    let lastP = -1;

    return onFrame(() => {
      const { p, rect, vh } = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const shade = Math.round(lerp(24, 0, smoothstep(range(p, 0.55, 1))));
      root.style.backgroundColor = `rgb(${shade} ${shade} ${shade})`;

      const intro = smoothstep(range(p, 0.02, 0.2));
      const split = smoothstep(range(p, 0.12, 0.52));
      const transfer = smoothstep(range(p, 0.3, 0.78));
      const settle = smoothstep(range(p, 0.72, 0.94));
      const exit = smoothstep(range(p, 0.88, 1));

      const stage = stageRef.current!;
      stage.style.opacity = String(intro * (1 - exit));
      stage.style.transform = `perspective(1100px) rotateX(${lerp(14, -2, intro)}deg) rotateY(${lerp(-10, 6, transfer)}deg) translate3d(0, ${lerp(5, -4, settle) - exit * 6}vh, 0)`;

      const source = sourceRef.current!;
      source.style.transform = `translate3d(${lerp(0, -8, split)}%, ${lerp(0, 5, split)}%, ${lerp(0, -70, split)}px) rotateY(${lerp(0, 24, split)}deg) rotateZ(${lerp(0, -3, split)}deg)`;
      source.style.opacity = String(1 - settle * 0.35);

      const target = targetRef.current!;
      target.style.transform = `translate3d(${lerp(0, 8, transfer)}%, ${lerp(0, -5, transfer)}%, ${lerp(-40, 45, transfer)}px) rotateY(${lerp(-24, 0, transfer)}deg) rotateZ(${lerp(3, 0, transfer)}deg)`;
      target.style.opacity = String(lerp(0.25, 1, transfer));

      coreRef.current!.style.transform = `rotateY(${lerp(-28, 28, transfer)}deg) rotateX(${lerp(12, -12, transfer)}deg) rotateZ(${transfer * 45}deg) scale(${lerp(0.92, 1.04, split)})`;
      ringARef.current!.style.transform = `translate3d(-50%, -50%, -40px) rotateX(72deg) rotateZ(${p * 220}deg)`;
      ringBRef.current!.style.transform = `translate3d(-50%, -50%, -70px) rotateY(68deg) rotateZ(${-p * 180}deg)`;

      const travel = lerp(-190, 190, transfer);
      const lift = Math.sin(transfer * Math.PI) * -28;
      packetRef.current!.style.transform = `translate3d(${travel}px, ${lift}px, ${lerp(0, 95, transfer)}px) rotateY(${lerp(0, 28, transfer)}deg) rotateZ(${lerp(-18, 18, transfer)}deg)`;
      packetRef.current!.style.opacity = String(intro * (1 - exit));

      beamRef.current!.style.transform = `scaleX(${transfer})`;
      percentRef.current!.textContent = `${Math.round(transfer * 100)}%`;
      statusRef.current!.textContent =
        transfer < 0.35 ? "REVIEWED" : transfer < 0.85 ? "ROUTING" : "ASSIGNED";
    });
  }, [reduced]);

  return (
    <section
      ref={rootRef}
      id="handoff"
      aria-labelledby="handoff-title"
      className="relative overflow-hidden bg-[#181818]"
      style={{ height: `${SECTION_VH}svh` }}
    >
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden px-4 py-16 text-center sm:px-6">
        <div className="relative z-10 max-w-2xl">
          <p className="caption-3 uppercase tracking-widest text-primary">The handoff</p>
          <h2 id="handoff-title" className="heading-5 mt-4 text-white">
            A report becomes a task without losing context.
          </h2>
          <p className="caption-5 mx-auto mt-4 max-w-lg leading-relaxed text-[#9B9B9B]">
            Details, priority, location, and ownership move together from the student view into the maintenance queue.
          </p>
        </div>

        <div
          ref={stageRef}
          aria-hidden="true"
          className="relative mt-6 h-[22rem] w-full max-w-5xl opacity-0 will-change-transform sm:mt-10 sm:h-[34rem]"
          style={{ transformStyle: "preserve-3d" }}
        >
          <div
            ref={ringARef}
            className="absolute left-1/2 top-1/2 size-[28rem] rounded-full border border-white/10"
            style={{ transformStyle: "preserve-3d" }}
          />
          <div
            ref={ringBRef}
            className="absolute left-1/2 top-1/2 size-[22rem] rounded-full border border-white/10"
            style={{ transformStyle: "preserve-3d" }}
          />

          <div className="absolute left-1/2 top-1/2 h-px w-[70%] -translate-x-1/2 -translate-y-1/2 bg-white/10">
            <span
              ref={beamRef}
              className="block h-px origin-left bg-primary"
              style={{ transform: "scaleX(0)" }}
            />
          </div>

          <div
            ref={sourceRef}
            className="surface absolute left-[2%] top-[28%] w-[10rem] rounded-2xl p-3 text-left will-change-transform sm:left-[10%] sm:top-[30%] sm:w-[19rem] sm:p-4"
          >
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-[#313131] text-primary">
                <ClipboardText size={16} aria-hidden="true" />
              </span>
              <span className="caption-4 text-white">REPORTED</span>
            </div>
            <p className="title-5 mt-4 text-white">Flickering lights</p>
            <p className="caption-5 mt-2 text-[#9B9B9B]">Lecture Hall A302 · Electrical</p>
            <div className="mt-4 h-px bg-white/10" />
            <div className="mt-4 flex items-center justify-between caption-5 text-[#9B9B9B]">
              <span>Location attached</span>
              <CheckCircle size={14} className="text-primary" aria-hidden="true" />
            </div>
          </div>

          <div
            ref={coreRef}
            className="absolute left-1/2 top-1/2 size-28 -translate-x-1/2 -translate-y-1/2 will-change-transform sm:size-36"
            style={{ transformStyle: "preserve-3d" }}
          >
            <div className="absolute inset-0 rounded-2xl border border-white/10 bg-[#272727]" />
            <div
              className="absolute inset-0 rounded-2xl border border-primary/40 bg-[#181818]"
              style={{ transform: "translateZ(36px)" }}
            >
              <div className="flex size-full items-center justify-center">
                <Wrench size={28} className="text-primary" aria-hidden="true" />
              </div>
            </div>
            <div
              className="absolute inset-0 rounded-2xl border border-white/10 bg-[#181818]/80"
              style={{ transform: "translateZ(-36px)" }}
            />
          </div>

          <div
            ref={targetRef}
            className="surface absolute right-[2%] top-[40%] w-[10rem] rounded-2xl p-3 text-left opacity-25 will-change-transform sm:right-[10%] sm:w-[19rem] sm:p-4"
          >
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-[#313131] text-primary">
                <Wrench size={16} aria-hidden="true" />
              </span>
              <span className="caption-4 text-white">ASSIGNED</span>
            </div>
            <p className="title-5 mt-4 text-white">Electrical team</p>
            <p className="caption-5 mt-2 text-[#9B9B9B]">Suresh Babu · High priority</p>
            <div className="mt-4 h-px bg-white/10" />
            <div className="mt-4 flex items-center justify-between caption-5 text-[#9B9B9B]">
              <span>Task created</span>
              <CheckCircle size={14} className="text-primary" aria-hidden="true" />
            </div>
          </div>

          <div
            ref={packetRef}
            className="absolute left-1/2 top-1/2 z-20 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-primary/40 bg-[#181818] opacity-0 shadow-[0_0_0_8px_rgba(120,101,255,0.08)] will-change-transform"
          >
            <span className="size-2 rounded-full bg-primary" />
          </div>
        </div>

        <div className="relative z-10 mt-2 flex items-center gap-3 font-mono caption-5 uppercase text-[#9B9B9B]">
          <span ref={statusRef}>REVIEWED</span>
          <span className="h-px w-12 bg-white/10" />
          <span ref={percentRef}>0%</span>
        </div>
      </div>
    </section>
  );
}
