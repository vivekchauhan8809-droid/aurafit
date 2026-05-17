import { createClient } from "@supabase/supabase-js";

// Load environment variables dynamically, checking both Next.js process.env and Vite import.meta.env
const getEnvVar = (name: string): string | undefined => {
  if (typeof process !== "undefined" && process.env) {
    if (process.env[name]) return process.env[name];
  }
  
  // Try Vite/meta env loading
  // @ts-ignore
  if (typeof import.meta !== "undefined" && import.meta.env) {
    // @ts-ignore
    if (import.meta.env[name]) return import.meta.env[name];
  }
  
  return undefined;
};

// Retrieve values with multiple fallback check options
const supabaseUrl = 
  getEnvVar("NEXT_PUBLIC_SUPABASE_URL") || 
  getEnvVar("VITE_SUPABASE_URL") || 
  "";

const supabaseAnonKey = 
  getEnvVar("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY") || 
  getEnvVar("NEXT_PUBLIC_SUPABASE_ANON_KEY") || 
  getEnvVar("VITE_SUPABASE_ANON_KEY") || 
  "";

// Reusable Supabase Client with strict production typing
export const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co", 
  supabaseAnonKey || "placeholder-key"
);

/**
 * Determine if Supabase backend is fully configured.
 * Helps fallback to robust localStorage mock integration if offline.
 */
export const isSupabaseConfigured = (): boolean => {
  if (typeof window !== "undefined" && sessionStorage.getItem("aurafit_force_offline") === "true") {
    return false;
  }
  return (
    !!supabaseUrl && 
    !!supabaseAnonKey && 
    supabaseUrl !== "https://placeholder.supabase.co" && 
    supabaseAnonKey !== "placeholder-key"
  );
};
