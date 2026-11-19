"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/contexts/AppContext";

export default function AuthCallbackPage() {
  const router = useRouter();
  const { authLoading, currentRole } = useApp();
  const [exchangeComplete, setExchangeComplete] = useState(false);
  const [message, setMessage] = useState("Completing sign-in…");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const providerError = params.get("error") || params.get("error_description");

    const hasActiveSession = () =>
      new Promise<boolean>((resolve) => {
        let settled = false;
        let timeoutId: number | undefined;
        let unsubscribe: (() => void) | undefined;

        const finish = (hasSession: boolean) => {
          if (settled) return;
          settled = true;
          if (timeoutId !== undefined) window.clearTimeout(timeoutId);
          unsubscribe?.();
          resolve(hasSession);
        };

        const { data } = supabase.auth.onAuthStateChange((_event, session) => {
          if (session) finish(true);
        });
        unsubscribe = () => data.subscription.unsubscribe();

        timeoutId = window.setTimeout(() => finish(false), 2500);

        void supabase.auth.getSession().then(({ data: sessionData }) => {
          if (sessionData.session) finish(true);
        });
      });

    const finishSignIn = async () => {
      if (!code || providerError) {
        const signedIn = await hasActiveSession();
        if (!active) return;

        if (signedIn) {
          setMessage("Loading your campus workspace…");
          setExchangeComplete(true);
          return;
        }

        setMessage("Sign-in could not be completed. Returning to login…");
        router.replace("/login?error=oauth_callback");
        return;
      }

      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!active) return;

      if (error) {
        const signedIn = await hasActiveSession();
        if (!active) return;

        if (signedIn) {
          setMessage("Loading your campus workspace…");
          setExchangeComplete(true);
          return;
        }

        setMessage("Sign-in could not be completed. Returning to login…");
        router.replace("/login?error=oauth_callback");
        return;
      }

      setMessage("Loading your campus workspace…");
      setExchangeComplete(true);
    };

    void finishSignIn();
    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (!exchangeComplete || authLoading) return;

    if (currentRole) {
      router.replace("/dashboard");
      return;
    }

    const timeout = window.setTimeout(() => {
      router.replace("/login?error=oauth_session");
    }, 8000);

    return () => window.clearTimeout(timeout);
  }, [exchangeComplete, authLoading, currentRole, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080B16] px-4">
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#11182B]/80 px-6 py-5 text-sm text-[#C5CBE0] shadow-xl">
        <LoaderCircle className="h-5 w-5 animate-spin text-[#7865FF]" />
        {message}
      </div>
    </main>
  );
}
