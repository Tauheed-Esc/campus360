"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Chrome, Facebook } from "lucide-react";

const demoAccounts = [
  {
    role: "student" as const,
    name: "Aarav Reddy",
    email: "aarav.reddy@kitw.ac.in",
    password: "demo123",
    description: "Student Portal",
  },
  {
    role: "staff" as const,
    name: "Suresh Babu",
    email: "suresh.babu@kitw.ac.in",
    password: "demo123",
    description: "Maintenance Staff",
  },
  {
    role: "admin" as const,
    name: "Admin User",
    email: "admin@kitw.ac.in",
    password: "demo123",
    description: "Administrator",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { setCurrentRole, setCurrentUserId, currentUser } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [oauthLoading, setOauthLoading] = useState<"google" | "facebook" | null>(null);
  const [oauthNotice, setOauthNotice] = useState<string | null>(null);
  const [isEmbedded, setIsEmbedded] = useState(false);

  const handleLogin = (role: "student" | "staff" | "admin") => {
    setCurrentUserId(
      role === "student" ? "student-1" : role === "staff" ? "staff-1" : "admin-1"
    );
    setCurrentRole(role);
    router.push("/dashboard");
  };

  React.useEffect(() => {
    try {
      setIsEmbedded(window.self !== window.top);
    } catch {
      setIsEmbedded(true);
    }
  }, []);

  React.useEffect(() => {
    const queryError = new URLSearchParams(window.location.search).get("error");
    if (queryError) {
      const messages: Record<string, string> = {
        oauth_callback: "OAuth sign-in was cancelled or rejected. Please try again.",
        oauth_session: "We could not load your campus profile. Please try again.",
      };
      setError(messages[queryError] ?? "Sign-in failed. Please try again.");
    }
  }, []);

  React.useEffect(() => {
    if (currentUser) {
      router.push("/dashboard");
    }
  }, [currentUser, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const role = email.includes("admin") ? "admin" : email.includes("staff") ? "staff" : "student";
    handleLogin(role);
  };

  const handleOAuthSignIn = async (provider: "google" | "facebook") => {
    setError(null);
    setOauthNotice(null);
    setOauthLoading(provider);

    const redirectTo = new URL("/auth/callback", window.location.origin).href;
    const useTopLevelTab = isEmbedded;
    const popup = useTopLevelTab ? window.open("", "_blank") : null;

    const { data, error: authError } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo, skipBrowserRedirect: useTopLevelTab },
    });

    if (authError) {
      popup?.close();
      setError(authError.message);
      setOauthLoading(null);
      return;
    }

    if (useTopLevelTab) {
      if (popup && data?.url) {
        popup.opener = null;
        popup.location.href = data.url;
      } else if (data?.url) {
        window.open(data.url, "_blank");
      }
      setOauthNotice(
        `${provider === "google" ? "Google" : "Facebook"} sign-in opened in a new tab. Complete it there, then return to this preview.`
      );
      setOauthLoading(null);
      return;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#080B16] via-[#0D1222] to-[#11182B]">
      <div className="flex min-h-screen">
        {/* Left panel - branding */}
        <div className="hidden lg:flex flex-1 flex-col justify-center px-16 relative overflow-hidden">
          <div className="absolute inset-0">
            <svg className="absolute -inset-0 overflow-hidden">
              <defs>
                <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#1a2332" />
                  <stop offset="50%" stopColor="#0d1222" />
                  <stop offset="100%" stopColor="#080b16" />
                </linearGradient>
              </defs>
              <rect width="100%" height="100%" fill="url(#bgGrad)" />
              <g className="nebula">
                <circle cx="20%" cy="30%" r="12%" fill="rgba(120, 101, 255, 0.08)" />
                <circle cx="60%" cy="50%" r="8%" fill="rgba(0, 212, 255, 0.05)" />
                <circle cx="80%" cy="20%" r="6%" fill="rgba(120, 101, 255, 0.04)" />
              </g>
            </svg>
          </div>
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7865FF] to-[#00D4FF] px-4 py-2 mb-8">
              <svg width="24" height="24" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="20" cy="20" r="18" stroke="url(#logoGrad)" strokeWidth="1.5" fill="none" />
                <circle cx="20" cy="20" r="7.5" fill="url(#logoGrad)" />
                <circle cx="29" cy="20" r="2.5" fill="#00D4FF" />
              </svg>
              <span className="text-sm font-semibold text-foreground">Campus360</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-3">
              Smarter Campuses.
              <br />
              <span className="text-gradient">Happier Communities.</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-md">
              AI-powered campus maintenance and complaint management platform
              connecting students, faculty, administrators, and maintenance teams.
            </p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground/70">
              <span className="h-2 w-2 rounded-full bg-[#22C98B]" />
              Live demo data for KITSW, Warangal
            </div>
          </div>
        </div>

        {/* Right panel - login form */}
        <div className="flex-1 flex items-center justify-center px-4 py-12 lg:max-w-lg">
          <Card className="w-full">
            <CardHeader>
              <CardTitle className="text-2xl">Welcome back</CardTitle>
              <CardDescription>
                Sign in to your Campus360 account
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium text-foreground/90">
                    Email address
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@kitw.ac.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-medium text-foreground/90">
                    Password
                  </label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                {error && (
                  <div className="text-sm text-[#FF647C] bg-[#FF647C]/10 border border-[#FF647C]/20 rounded-xl px-3 py-2">
                    {error}
                  </div>
                )}
                {oauthNotice && (
                  <div className="text-xs text-[#00D4FF] bg-[#00D4FF]/10 border border-[#00D4FF]/20 rounded-xl px-3 py-2">
                    {oauthNotice}
                  </div>
                )}
                <Button type="submit" className="w-full" size="lg">
                  Sign In
                </Button>
              </form>

              <div className="mt-5 space-y-2">
                {isEmbedded && (
                  <p className="text-[11px] text-muted-foreground/60 text-center">
                    Google/Facebook sign-in opens in a new tab inside the preview.
                  </p>
                )}
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-center gap-3 border-white/10 bg-white/[0.02] hover:bg-white/[0.06]"
                  disabled={oauthLoading !== null}
                  onClick={() => void handleOAuthSignIn("google")}
                >
                  <Chrome className="h-4 w-4" />
                  {oauthLoading === "google" ? "Redirecting to Google…" : "Continue with Google"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-center gap-3 border-white/10 bg-white/[0.02] hover:bg-white/[0.06]"
                  disabled={oauthLoading !== null}
                  onClick={() => void handleOAuthSignIn("facebook")}
                >
                  <Facebook className="h-4 w-4" />
                  {oauthLoading === "facebook" ? "Redirecting to Facebook…" : "Continue with Facebook"}
                </Button>
              </div>

              <div className="mt-6 pt-6 border-t border-white/[0.06]">
                <p className="text-xs text-muted-foreground/60 mb-3 text-center">
                  OR TRY A DEMO ACCOUNT
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {demoAccounts.map((acc) => (
                    <Button
                      key={acc.role}
                      variant="outline"
                      className="flex flex-col items-center gap-1 h-auto py-3"
                      onClick={() => handleLogin(acc.role)}
                    >
                      <span className="text-xs font-medium">{acc.description}</span>
                      <span className="text-[10px] text-muted-foreground/60">
                        {acc.email}
                      </span>
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
