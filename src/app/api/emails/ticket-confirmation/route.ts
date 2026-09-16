import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { mapRun, type RunRow } from "@/lib/mappers";
import { sendEmail } from "@/lib/email/send";
import { ticketConfirmationEmail } from "@/lib/email/templates";

export async function POST(request: Request) {
  const { runId } = await request.json();
  if (!runId) {
    return NextResponse.json({ error: "runId is required" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const [{ data: runRow }, { data: registration }] = await Promise.all([
    supabase.from("runs_with_spots").select("*").eq("id", runId).maybeSingle(),
    supabase
      .from("registrations")
      .select("bib_number")
      .eq("run_id", runId)
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  if (!runRow || !registration) {
    return NextResponse.json(
      { error: "Run or registration not found" },
      { status: 404 }
    );
  }

  const { subject, html } = ticketConfirmationEmail(
    mapRun(runRow as RunRow),
    registration.bib_number
  );

  try {
    await sendEmail({ to: user.email, subject, html });
  } catch (error) {
    // Email delivery is best-effort — the registration itself already
    // succeeded, so don't fail the request over a mail provider hiccup.
    console.error("Failed to send ticket confirmation email:", error);
  }

  return NextResponse.json({ ok: true });
}
