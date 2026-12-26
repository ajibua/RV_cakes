import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { assertSupabaseConfigured, env } from "./env";

let cached: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  assertSupabaseConfigured();
  if (!cached) {
    cached = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cached;
}
