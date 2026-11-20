"use client";

import { useEffect } from "react";

export function KeyboardGuard() {
  useEffect(() => {
    const guard = (event: KeyboardEvent) => {
      if (!event.key || typeof event.key !== "string") {
        Object.defineProperty(event, "key", {
          value: "",
          configurable: true,
        });
      }
    };

    window.addEventListener("keydown", guard, true);
    return () => window.removeEventListener("keydown", guard, true);
  }, []);

  return null;
}
