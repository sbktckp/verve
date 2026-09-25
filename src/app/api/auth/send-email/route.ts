import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email/send";
import { buildAuthEmails, type SendEmailHookPayload } from "@/lib/email/authEmails";
import { verifyStandardWebhook } from "@/lib/standardWebhook";

// Supabase "Send Email" auth hook. Supabase calls this instead of sending its
// own plain emails, so every sign-up, reset, email-change and security email
// is built from our templates and sent through Resend. The request is signed
// by Supabase; anything unsigned is rejected.
export async function POST(request: Request) {
  const secret = process.env.SEND_EMAIL_HOOK_SECRET;
  if (!secret) {
    return hookError(500, "SEND_EMAIL_HOOK_SECRET is not configured");
  }

  const body = await request.text();
  if (!verifyStandardWebhook(body, request.headers, secret)) {
    return hookError(401, "Invalid signature");
  }

  let payload: SendEmailHookPayload;
  try {
    payload = JSON.parse(body);
  } catch {
    return hookError(400, "Invalid JSON");
  }

  try {
    for (const email of buildAuthEmails(payload)) {
      await sendEmail(email);
    }
  } catch (e) {
    console.error("Auth email failed:", e);
    return hookError(500, e instanceof Error ? e.message : "Could not send email");
  }

  return NextResponse.json({});
}

function hookError(status: number, message: string) {
  return NextResponse.json(
    { error: { http_code: status, message } },
    { status }
  );
}
