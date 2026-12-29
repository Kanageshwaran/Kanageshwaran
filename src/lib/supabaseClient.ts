import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase env vars. Check .env.local");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  // The catalog is deliberately anonymous and read-only. Never persist or process visitor auth sessions.
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});
