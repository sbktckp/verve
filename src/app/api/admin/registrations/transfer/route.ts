import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminEmail } from "@/lib/adminAuth";

// Admin: hand a ticket to another Verve account. The bib, payment and duo
// pairing stay with the ticket; the previous owner's personal details don't.
export async function PATCH(request: Request) {
  const by = await getAdminEmail();
  if (!by) return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  const b = (await request.json().catch(() => ({}))) as { id?: string; toEmail?: string };
  const email = (b.toEmail ?? "").trim().toLowerCase();
  if (!b.id || !email.includes("@")) {
    return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  }

  const db = createAdminClient();
  const { data: reg } = await db
    .from("registrations")
    .select("id, run_id, user_id, partner_user_id, checked_in_at, started_at, finished_at")
    .eq("id", b.id)
    .maybeSingle();
  if (!reg) return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  if (reg.checked_in_at || reg.started_at || reg.finished_at) {
    return NextResponse.json({ error: "This runner has already checked in." }, { status: 409 });
  }

  const { data: found } = await db
    .rpc("find_user_by_email", { p_email: email })
    .maybeSingle<{ id: string }>();
  if (!found) {
    return NextResponse.json(
      { error: "No Verve account with that email yet. Ask them to sign up first." },
      { status: 404 }
    );
  }

  // The (run, user) unique index refuses someone who already has a ticket.
  const { error } = await db
    .from("registrations")
    .update({
      user_id: found.id,
      user_email: email,
      full_name: null,
      roll_no: null,
      phone: null,
      hostel_name: null,
      hostel_email: null,
      mental_health_rating: null,
    })
    .eq("id", reg.id);
  if (error) {
    const taken = error.code === "23505";
    if (!taken) console.error("transfer failed:", error);
    return NextResponse.json(
      { error: taken ? "That person already has a ticket for this run." : "Couldn't transfer it." },
      { status: taken ? 409 : 500 }
    );
  }

  if (reg.partner_user_id) {
    const { error: pairError } = await db
      .from("registrations")
      .update({ partner_user_id: found.id })
      .eq("run_id", reg.run_id)
      .eq("partner_user_id", reg.user_id);
    if (pairError) {
      console.error("transfer: partner link update failed:", pairError);
      return NextResponse.json({ error: "Ticket moved, but the duo link needs fixing." }, { status: 500 });
    }
  }
  console.log(`ticket ${reg.id} transferred by ${by}: ${reg.user_id} -> ${found.id}`);
  return NextResponse.json({ ok: true });
}
