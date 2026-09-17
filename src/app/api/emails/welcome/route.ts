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

  const { data: profile } = await supabase
    .from("profiles")
    .select("name, welcome_email_sent")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.welcome_email_sent) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const { subject, html } = welcomeEmail(profile.name);
  try {
    await sendEmail({ to: user.email, subject, html });
  } catch (error) {
    console.error("Failed to send welcome email:", error);
    return NextResponse.json({ ok: false }, { status: 200 });
  }

  await supabase
    .from("profiles")
    .update({ welcome_email_sent: true })
    .eq("id", user.id);

  return NextResponse.json({ ok: true });
}
