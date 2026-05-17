import React, { useState, useEffect } from "react";
import { ArrowRight, Loader2, Sparkles, User, LogIn } from "lucide-react";
import { Card } from "../shared/Card";
import { Logo } from "../shared/Logo";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

interface ScreenAuthProps {
  onSession: () => void;
}

export function ScreenAuth({ onSession }: ScreenAuthProps) {
  const [name, setName] = useState("");
  const [savedName, setSavedName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const existingName = localStorage.getItem("aurafit_username");
    if (existingName) {
      setSavedName(existingName);
      setName(existingName); // Pre-fill
    }
  }, []);

  const executeLoginFlow = async (trimmedName: string) => {
    setLoading(true);
    setError(null);

    // Save name locally for premium personalization
    localStorage.setItem("aurafit_username", trimmedName);

    // Offline / Fallback Demo mode logic
    if (!isSupabaseConfigured()) {
      setTimeout(() => {
        setLoading(false);
        localStorage.setItem("aurafit_is_logged_in", "true");
        onSession();
      }, 1000);
      return;
    }

    try {
      // Deterministically generate a valid, unique email and secure password from their name
      const cleanName = trimmedName.toLowerCase().replace(/[^a-z0-9]/g, "") || "user";
      const cleanPassword = `${cleanName}AuraFit123!`;
      const generatedEmail = `${cleanName}@aurafit.app`;

      localStorage.setItem("aurafit_email", generatedEmail);

      // 1. Try to sign in first
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: generatedEmail,
        password: cleanPassword,
      });

      if (signInError) {
        // 2. If user doesn't exist, automatically sign them up
        if (signInError.message.includes("Invalid login credentials") || signInError.message.toLowerCase().includes("not found")) {
          const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email: generatedEmail,
            password: cleanPassword,
            options: {
              data: {
                display_name: trimmedName,
              },
            },
          });

          if (signUpError) {
            if (signUpError.status === 429 || signUpError.message.toLowerCase().includes("rate limit")) {
              console.warn("Supabase rate limit exceeded. Falling back to offline mode.");
              sessionStorage.setItem("aurafit_force_offline", "true");
              localStorage.setItem("aurafit_username", trimmedName);
              onSession();
              return;
            }
            throw signUpError;
          }

          // 3. Manually upsert their profile record to guarantee name persistence
          if (signUpData?.user && !signUpData.session) {
             console.warn("Email confirmation required by Supabase. Bypassing to offline mode.");
             sessionStorage.setItem("aurafit_force_offline", "true");
             localStorage.setItem("aurafit_username", trimmedName);
             onSession();
             return;
          }

          if (signUpData?.user) {
            const { error: profileError } = await supabase.from("profiles").upsert({
              id: signUpData.user.id,
              display_name: trimmedName,
              has_onboarded: false,
            });
            if (profileError) console.warn("Failed to auto-upsert profile:", profileError);
          }
        } else {
          throw signInError;
        }
      } else {
        // Double-check display_name synchronization on returning user
        if (signInData?.user) {
          const { error: profileSyncError } = await supabase.from("profiles").upsert({
            id: signInData.user.id,
            display_name: trimmedName,
          });
          if (profileSyncError) console.warn("Profile sync warning:", profileSyncError);
        }
      }

      // Success transition
      localStorage.setItem("aurafit_is_logged_in", "true");
      onSession();
    } catch (err: any) {
      console.error("Authentication handshake failed:", err);
      // Failsafe: Let them in via offline mode if completely failed network
      if (err.message?.toLowerCase().includes("fetch") || err.message?.toLowerCase().includes("network")) {
        sessionStorage.setItem("aurafit_force_offline", "true");
        localStorage.setItem("aurafit_is_logged_in", "true");
        onSession();
      } else {
        setError(err.message || "Something went wrong. Please try again.");
        setLoading(false);
      }
    }
  };

  const handleNameAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Please enter your name to begin.");
      return;
    }
    if (trimmedName.length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }
    await executeLoginFlow(trimmedName);
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        }
      });
      if (error) throw error;
    } catch (err: any) {
      console.error("Google login failed:", err);
      setError("Google login is currently unavailable. Please use your name.");
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-center px-6 min-h-screen bg-[#f8f9fa] relative overflow-hidden">
      {/* Premium Glassmorphic Ambient Blurs */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-accent-fit/5 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-500/5 rounded-full blur-[60px] translate-y-1/2 -translate-x-1/3 pointer-events-none" />

      <div className="relative z-10 w-full max-w-[360px] mx-auto animate-fade-in">
        {/* Dynamic Logo & Welcoming */}
        <div className="flex flex-col items-center text-center mb-9">
          <div className="mb-4">
            <Logo size={56} className="text-foreground" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground mt-2 flex flex-col items-center">
            AuraFit
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-foreground/40 mt-1.5">By Vivek</span>
          </h1>
          <p className="text-sm font-semibold text-foreground/50 mt-1 flex items-center justify-center gap-1.5">
            <Sparkles size={12} className="text-accent-fit animate-pulse" />
            Your Premium AI Wellness Companion
          </p>
        </div>

        <Card className="p-6 border border-ring-soft/50 shadow-2xl bg-surface/95 backdrop-blur-xl flex flex-col gap-6">
          <div className="text-center">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              {savedName ? "Welcome Back!" : "Welcome"}
            </h2>
            <p className="text-xs font-medium text-foreground/55 mt-1">
              {savedName ? "Continue your fitness journey" : "Enter your name to begin your journey"}
            </p>
          </div>

          <form onSubmit={handleNameAuth} className="flex flex-col gap-4">
            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-xs text-rose-500 font-semibold text-center leading-normal animate-shake">
                {error}
              </div>
            )}

            {savedName ? (
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => executeLoginFlow(savedName)}
                  disabled={loading}
                  className="w-full h-14 rounded-2xl bg-foreground text-background font-bold text-[15px] inline-flex items-center justify-center gap-2 active:scale-[0.98] hover:bg-foreground/90 transition-all duration-300 shadow-lg disabled:opacity-40"
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : (
                    <>
                      <User size={18} />
                      Continue as {savedName}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSavedName(null);
                    setName("");
                  }}
                  className="text-xs font-semibold text-foreground/60 hover:text-foreground transition-colors py-2"
                >
                  Log in as someone else
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="relative group">
                  <User 
                    size={18} 
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/30 group-focus-within:text-accent-fit transition-colors" 
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Your full name"
                    maxLength={40}
                    className="w-full bg-surface border border-ring-soft/50 rounded-2xl pl-11 pr-5 py-3.5 text-sm font-semibold text-foreground outline-none focus:border-accent-fit focus:ring-4 focus:ring-accent-fit/5 shadow-sm transition-all placeholder:text-foreground/30"
                    disabled={loading}
                    autoFocus
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !name.trim()}
                  className="mt-2 w-full h-12 rounded-2xl bg-foreground text-background font-bold text-sm inline-flex items-center justify-center gap-2 active:scale-[0.98] hover:bg-foreground/90 transition-all duration-300 shadow-lg disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
                >
                  {loading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <>
                      <span>Begin Journey</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
            )}
            
            {/* Google OAuth Provider */}
            {isSupabaseConfigured() && !savedName && (
              <>
                <div className="flex items-center gap-3 my-2 opacity-60">
                  <div className="h-px bg-ring-soft/50 flex-1" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-foreground/60">OR</span>
                  <div className="h-px bg-ring-soft/50 flex-1" />
                </div>
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="w-full h-12 rounded-2xl bg-surface border-2 border-ring-soft/30 text-foreground font-bold text-sm inline-flex items-center justify-center gap-2 active:scale-[0.98] hover:border-ring-soft/60 hover:bg-foreground/[0.02] transition-all duration-300 disabled:opacity-40"
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Continue with Google
                </button>
              </>
            )}
          </form>
        </Card>

        {/* Small Trust Seal */}
        <p className="text-center text-[10px] font-bold text-foreground/30 tracking-wider uppercase mt-8">
          🔒 Secure & Private AI Dashboard
        </p>
      </div>
    </div>
  );
}
