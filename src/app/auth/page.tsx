"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Lock, LogOut } from "lucide-react";
import { HaqShieldLogo } from "@/components/brand/haq-shield-logo";
import { Button } from "@/components/ui/primitives";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

export default function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const configured = isSupabaseConfigured();

  useEffect(() => {
    if (!configured) return;
    const supabase = createSupabaseBrowserClient();
    supabase.auth.getUser().then(({ data }) => {
      setCurrentUserEmail(data.user?.email ?? null);
    });
  }, [configured]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);

    if (!configured) {
      setErrorMsg("Supabase environment variables are not configured.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (mode === "signin") {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        setCurrentUserEmail(data.user?.email ?? null);
        setStatusMsg("Signed in securely via Supabase Auth.");
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
        if (data.session) {
          setCurrentUserEmail(data.user?.email ?? null);
          setStatusMsg("Account created and signed in.");
        } else {
          setStatusMsg(
            "Registration submitted! Please check your email inbox to confirm your verification link."
          );
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!configured) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setCurrentUserEmail(null);
    setStatusMsg("Signed out cleanly.");
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="rounded-md bg-white border border-[#1E2420]/12 p-7 shadow-xs space-y-6">
        <div className="space-y-2 text-center">
          <div className="flex justify-center">
            <HaqShieldLogo size="md" />
          </div>
          <h1 className="text-xl font-bold text-[#14362D] pt-2">
            Citizen & Legal Reviewer Account
          </h1>
          <p className="text-xs text-[#525B54]">
            Basic legal guidance works without registration. Sign in to sync saved cases across devices or access authorized reviewer workflows.
          </p>
        </div>

        {statusMsg && (
          <div
            role="status"
            className="rounded bg-[#14362D] text-white p-3 text-xs flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-[#B08D57] shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="rounded bg-[#FEF6F6] border border-[#962626]/30 text-[#962626] p-3 text-xs flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {currentUserEmail ? (
          <div className="space-y-4 text-center">
            <div className="rounded bg-[#FAF8F3] p-4 text-xs space-y-1">
              <p className="text-[#525B54]">Authenticated Session</p>
              <p className="font-bold text-[#14362D] text-sm">{currentUserEmail}</p>
            </div>
            <div className="flex flex-col gap-2">
              <Link
                href="/dashboard"
                className="h-10 rounded bg-[#14362D] text-white text-xs font-semibold flex items-center justify-center"
              >
                Go to My Saved Cases & Privacy Controls
              </Link>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleSignOut()}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-1 rounded bg-[#FAF8F3] p-1">
              <button
                type="button"
                onClick={() => setMode("signin")}
                className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  mode === "signin" ? "bg-[#14362D] text-white" : "text-[#1E2420]"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode("signup")}
                className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  mode === "signup" ? "bg-[#14362D] text-white" : "text-[#1E2420]"
                }`}
              >
                Create Account
              </button>
            </div>

            <div>
              <label htmlFor="auth-email" className="block text-xs font-bold mb-1">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="citizen@example.com"
                className="w-full h-10 rounded bg-[#FAF8F3] border border-[#1E2420]/15 px-3 text-xs"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-bold mb-1">
                Password (min 8 characters)
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={8}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-10 rounded bg-[#FAF8F3] border border-[#1E2420]/15 px-3 text-xs"
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              <Lock className="w-3.5 h-3.5" />
              <span>
                {loading
                  ? "Authenticating..."
                  : mode === "signin"
                    ? "Sign In Securely"
                    : "Create Citizen Account"}
              </span>
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
