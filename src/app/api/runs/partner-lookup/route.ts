import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Checks a duo partner before checkout: they must already have a Verve
// account, can't be you, and can't already hold a ticket (or be mid-checkout)
// for this run. Returns only their display name and picture, never anything
// else about the account.
export async function POST(request: Request) {
  const { runId, email } = (await request.json().catch(() => ({}))) as {
    runId?: string;
    email?: string;
  };
  const clean = (email ?? "").trim().toLowerCase();
  if (!runId || !EMAIL_RE.test(clean) || clean.length > 254) {
    return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  }
  if (clean === (user.email ?? "").toLowerCase()) {
    return NextResponse.json(
      { status: "self", error: "That's your own email. Add your plus-one's." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { data: found, error } = await admin
    .rpc("find_user_by_email", { p_email: clean })
    .maybeSingle<{ id: string; name: string | null; avatar_url: string | null }>();
  if (error) {
    console.error("find_user_by_email failed:", error);
    return NextResponse.json({ error: "Couldn't check that email, try again" }, { status: 500 });
  }
  if (!found) {
    return NextResponse.json({ status: "not_found" });
  }

  const [{ data: reg }, { data: holds }] = await Promise.all([
    admin
      .from("registrations")
      .select("id")
      .eq("run_id", runId)
      .eq("user_id", found.id)
      .maybeSingle(),
    admin
      .from("seat_holds")
      .select("id, user_id, partner_user_id, expires_at")
      .eq("run_id", runId)
      .gte("expires_at", new Date().toISOString())
      .or(`user_id.eq.${found.id},partner_user_id.eq.${found.id}`),
  ]);
  const firstName = (found.name ?? "They").split(" ")[0];
  if (reg) {
    return NextResponse.json({
      status: "registered",
      error: `${firstName} already has a ticket for this run.`,
    });
  }
  // Your own earlier checkout with this same partner is fine to resume.
  const blocking = (holds ?? []).filter((h) => h.user_id !== user.id);
  if (blocking.length > 0) {
    // When the hold frees up, in IST, e.g. "9:21 PM".
    const until = new Date(
      Math.max(...blocking.map((h) => new Date(h.expires_at).getTime()))
    ).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
    // They already started paying for a duo with YOU as the plus-one.
    const withYou = blocking.some((h) => h.user_id === found.id && h.partner_user_id === user.id);
    return NextResponse.json({
      status: "busy",
      error: withYou
        ? `${firstName} has already started checkout with you as their plus-one. Let them finish paying, or try again after ${until}.`
        : `${firstName} is checking out with someone else right now. Try again after ${until}.`,
    });
  }

  return NextResponse.json({
    status: "ok",
    partner: { id: found.id, name: found.name ?? clean.split("@")[0], avatarUrl: found.avatar_url },
  });
}
