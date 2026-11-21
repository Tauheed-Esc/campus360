"use client";

import { useEffect, useRef, useState } from "react";
import { CaretDown, CaretUp } from "@phosphor-icons/react/ssr";
import { onFrame, startAutoScroll, stopAutoScroll } from "@/lib/landing-scroll";

type Direction = "down" | "up";

export function AutoScrollButton() {
  const [direction, setDirection] = useState<Direction>("down");
  const [auto, setAuto] = useState(false);
  const autoRef = useRef(false);
  const directionRef = useRef<Direction>("down");
  const lastYRef = useRef(0);

  useEffect(() => {
    lastYRef.current = window.scrollY;
    return onFrame(() => {
      if (autoRef.current) return;
      const max = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const y = window.scrollY;
      let next = directionRef.current;

      if (y >= max - 6) next = "up";
      else if (y <= 6) next = "down";
      else if (Math.abs(y - lastYRef.current) > 2) {
        next = y > lastYRef.current ? "up" : "down";
      }

      lastYRef.current = y;
      if (next !== directionRef.current) {
        directionRef.current = next;
        setDirection(next);
      }
    });
  }, []);

  const handleClick = () => {
    if (autoRef.current) {
      stopAutoScroll();
      autoRef.current = false;
      setAuto(false);
      return;
    }

    const max = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const next: Direction = window.scrollY >= max - 6 ? "up" : "down";

    autoRef.current = true;
    directionRef.current = next;
    lastYRef.current = window.scrollY;
    setAuto(true);
    setDirection(next);

    startAutoScroll(next, () => {
      autoRef.current = false;
      setAuto(false);
      const currentMax = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const endDirection: Direction =
        window.scrollY >= currentMax - 6 ? "up" : "down";
      directionRef.current = endDirection;
      lastYRef.current = window.scrollY;
      setDirection(endDirection);
    });
  };

  const Icon = direction === "down" ? CaretDown : CaretUp;

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={
        auto
          ? `Stop auto scrolling ${direction}`
          : `Auto scroll ${direction}`
      }
      className="surface fixed bottom-4 right-3 z-50 inline-flex items-center gap-2 rounded-full px-3 py-2.5 text-white shadow-[0_16px_40px_-20px_rgba(0,0,0,0.9)] transition-transform duration-500 motion-base hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-black sm:bottom-6 sm:right-6 sm:px-4 sm:py-3"
    >
      {auto && (
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-primary"
        />
      )}
      <span className="caption-4 uppercase tracking-[0.08em]">
        {direction === "down" ? "Scroll down" : "Scroll up"}
      </span>
      <Icon size={16} weight="bold" aria-hidden="true" />
    </button>
  );
}
