"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle,
  ShieldCheck,
  SignIn,
} from "@phosphor-icons/react/ssr";
import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { GoogleLogo } from "@/components/google-logo";
import { Logo } from "@/components/layout/logo";

const demoAccounts = [
  {
    role: "student" as const,
    description: "Student portal",
    email: "aarav.reddy@kitw.ac.in",
  },
  {
    role: "staff" as const,
    description: "Staff portal",
    email: "suresh.babu@kitw.ac.in",
  },
  {
    role: "admin" as const,
    description: "Admin portal",
    email: "admin@kitw.ac.in",
  },
];

type Mode = "login" | "signup";

export function AuthPanel({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { setCurrentRole, setCurrentUserId, currentUser, authLoading } = useApp();
  const [error, setError] = React.useState<string | null>(null);
  const [oauthLoading, setOauthLoading] = React.useState(false);

  const isSignup = mode === "signup";

  React.useEffect(() => {
    if (authLoading) return;

    const queryError = new URLSearchParams(window.location.search).get("error");
    if (!queryError) return;

    if (currentUser) {
      window.history.replaceState({}, document.title, window.location.pathname);
      router.replace("/dashboard");
      return;
    }

    const messages: Record<string, string> = {
      oauth_callback: "Sign in was cancelled or rejected. Try again.",
      oauth_session: "We could not load your campus profile. Try again.",
      non_kitsw_email: "Use your official KITSW Google account ending with @kitsw.ac.in.",
    };
    setError(messages[queryError] ?? "Sign in failed. Try again.");
    window.history.replaceState({}, document.title, window.location.pathname);
  }, [authLoading, currentUser, router]);

  React.useEffect(() => {
    if (currentUser) {
      router.push("/dashboard");
    }
  }, [currentUser, router]);

  const handleDemoLogin = (role: "student" | "staff" | "admin") => {
    setError(null);
    setCurrentUserId(
      role === "student" ? "student-1" : role === "staff" ? "staff-1" : "admin-1"
    );
    setCurrentRole(role);
    router.push("/dashboard");
  };

  const handleGoogle = async () => {
    setError(null);
    setOauthLoading(true);
    const redirectTo = new URL("/auth/callback", window.location.origin).href;
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (authError) {
      setError(authError.message);
      setOauthLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <a
        href="#auth-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[#313131] focus:px-3 focus:py-2 focus:text-white"
      >
        Skip to authentication
      </a>

      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="focus-ring rounded-lg" aria-label="Campus360 home">
          <Logo size={32} />
        </Link>
        <Link
          href="/"
          className="caption-4 inline-flex items-center gap-2 text-[#9B9B9B] transition-colors duration-300 hover:text-white motion-base focus-ring rounded"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to home
        </Link>
      </header>

      <main
        id="auth-main"
        className="mx-auto grid max-w-6xl gap-8 px-5 pb-16 pt-8 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-12"
      >
        <section className="max-w-xl">
          <p className="caption-3 uppercase tracking-widest text-primary">
            {isSignup ? "Create your workspace" : "KITSW campus workspace"}
          </p>
          <h1 className="heading-2 mt-4">
            {isSignup ? (
              <>
                Start with one issue.
                <br />
                End with a clearer campus.
              </>
            ) : (
              <>
                Sign in to keep campus work moving.
              </>
            )}
          </h1>
          <p className="body-3 mt-6 max-w-xl text-[#9B9B9B]">
            Report an issue, follow a repair, or manage campus maintenance from one shared workspace. Your role is detected from your verified KITSW email.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            <span className="inline-flex items-center gap-2">
              <CheckCircle size={16} className="text-primary" aria-hidden="true" />
              <span className="caption-5 text-[#9B9B9B]">Track every update</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck size={16} className="text-primary" aria-hidden="true" />
              <span className="caption-5 text-[#9B9B9B]">Role based access</span>
            </span>
          </div>
        </section>

        <Card className="surface w-full rounded-2xl">
          <CardHeader>
            <CardTitle className="heading-6">
              {isSignup ? "Create your account" : "Welcome back"}
            </CardTitle>
            <CardDescription className="body-6 mt-2 text-[#9B9B9B]">
              {isSignup
                ? "Use your official KITSW Google account. Your batch, department, serial number, profile, and role are created automatically."
                : "Sign in with your KITSW Google account. Your batch, department, and role are detected automatically."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {error && (
              <div role="alert" className="surface rounded-xl px-3 py-2">
                <p className="caption-4 text-[#FF647C]">{error}</p>
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              className="flat-button button-md w-full justify-center gap-3 rounded-lg px-3 py-2"
              disabled={oauthLoading}
              onClick={() => void handleGoogle()}
            >
              <GoogleLogo className="h-4 w-4" />
              {oauthLoading
                ? isSignup
                  ? "Creating with Google"
                  : "Redirecting to Google"
                : isSignup
                  ? "Sign up with Google"
                  : "Continue with Google"}
            </Button>

            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
              <p className="title-5 text-white">No password needed</p>
              <p className="caption-5 mt-2 leading-relaxed text-[#9B9B9B]">
                Campus360 uses your verified Google identity. There is no separate Campus360 password to create or reset.
              </p>
              <p className="caption-5 mt-3 border-t border-white/5 pt-3 leading-relaxed text-[#9B9B9B]">
                Student example: <span className="text-white">b24ec105@kitw.ac.in</span> means 2024 batch, EC department, serial 105.
              </p>
              <p className="caption-5 mt-2 leading-relaxed text-[#FFB84D]">
                Only official @kitsw.ac.in Google accounts are accepted.
              </p>
            </div>

            <div className="border-t border-white/5 pt-5">
              <p className="caption-5 mb-3 text-center text-[#9B9B9B]">
                OR EXPLORE A DEMO ACCOUNT
              </p>
              <div className="grid gap-2 sm:grid-cols-3">
                {demoAccounts.map((acc) => (
                  <Button
                    key={acc.role}
                    variant="outline"
                    className="flat-button button-sm flex h-auto flex-col items-center gap-1 rounded-lg px-3 py-2"
                    onClick={() => handleDemoLogin(acc.role)}
                  >
                    <span className="caption-4">{acc.description}</span>
                    <span className="caption-5 text-[#9B9B9B]">{acc.email}</span>
                  </Button>
                ))}
              </div>
            </div>

            <p className="caption-5 flex items-center justify-center gap-2 text-center text-[#9B9B9B]">
              <SignIn size={14} aria-hidden="true" />
              {isSignup ? (
                <>
                  Already have an account?{" "}
                  <Link href="/login" className="text-primary hover:underline">
                    Sign in
                  </Link>
                </>
              ) : (
                <>
                  New here?{" "}
                  <Link href="/signup" className="text-primary hover:underline">
                    Create an account
                  </Link>
                </>
              )}
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
