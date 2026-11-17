"use client";

import { Toaster } from "sonner";

export function Sonner() {
  return (
    <Toaster
      position="top-right"
      richColors
      className="pointer-events-auto"
      toastOptions={{
        classNames: {
          toast:
            "rounded-xl border border-white/10 bg-[#11182B] text-foreground shadow-[0_16px_48px_-12px_rgba(0,0,0,0.8)]",
          description: "text-muted-foreground/90",
          actionButton:
            "bg-white/[0.06] hover:bg-white/[0.12] text-primary border border-white/10",
          cancelButton:
            "bg-white/[0.04] hover:bg-white/[0.08] text-muted-foreground border border-white/10",
        },
        style: {
          background: "#11182B",
          color: "#F4F6FF",
        },
      }}
    />
  );
}