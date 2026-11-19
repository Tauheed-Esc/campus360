"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";

export default function Home() {
  const router = useRouter();
  const { currentRole } = useApp();

  useEffect(() => {
    if (currentRole) {
      router.push("/dashboard");
    } else {
      router.push("/login");
    }
  }, [currentRole, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080B16]">
      <div className="text-muted-foreground">Loading...</div>
    </div>
  );
}
