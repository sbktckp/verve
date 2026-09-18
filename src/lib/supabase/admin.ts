import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Service-role client for contexts with no user session to key RLS off of
// — right now that's exactly one caller: the Razorpay webhook, which is a
// server-to-server call from Razorpay with no cookies at all. Never expose
// this to the browser or use it where a user-scoped client would do.
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured");
  }
  return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
