import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin";

// Returns the signed-in admin's email, or null. Every /api/admin write goes
// through this before touching the database with the service role.
export async function getAdminEmail(): Promise<string | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.email && isAdminEmail(user.email) ? user.email : null;
}
