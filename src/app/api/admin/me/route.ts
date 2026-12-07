import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin";

// Tells the signed-in user whether they are an admin, so client components can
// show admin UI without the allowlist ever reaching the browser.
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return NextResponse.json(
    { admin: isAdminEmail(user?.email) },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
