import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/send";
import { welcomeEmail } from "@/lib/email/templates";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  // Atomically claim the "send" — the update only affects a row if
  // welcome_email_sent is still false, so two concurrent calls (e.g. two
  // tabs both firing SIGNED_IN) can't both win this race and both send.
  const { data: claimed } = await supabase
    .from("profiles")
    .update({ welcome_email_sent: true })
    .eq("id", user.id)
    .eq("welcome_email_sent", false)
    .select("name")
    .maybeSingle();

  if (!claimed) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const { subject, html } = welcomeEmail(claimed.name);
  try {
    await sendEmail({ to: user.email, subject, html });
  } catch (error) {
    console.error("Failed to send welcome email:", error);
    // Already claimed — a transient send failure here means this account
    // just won't get a welcome email, which is an acceptable trade-off
    // for guaranteeing it never sends twice.
    return NextResponse.json({ ok: false }, { status: 200 });
  }

  return NextResponse.json({ ok: true });
}
