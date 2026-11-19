"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("Completing sign-in…");

  useEffect(() => {
    let active = true;
    const code = searchParams.get("code");

    const finishSignIn = async () => {
      if (!code) {
        router.replace("/login?error=oauth_callback");
        return;
      }

      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!active) return;

      if (error) {
        setMessage("Sign-in could not be completed. Returning to login…");
        router.replace("/login?error=oauth_callback");
        return;
      }
      router.replace("/dashboard");
    };

    void finishSignIn();
    return () => {
      active = false;
    };
  }, [router, searchParams]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080B16] px-4">
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#11182B]/80 px-6 py-5 text-sm text-[#C5CBE0] shadow-xl">
        <LoaderCircle className="h-5 w-5 animate-spin text-[#7865FF]" />
        {message}
      </div>
    </main>
  );
}
