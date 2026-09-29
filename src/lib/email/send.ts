import "server-only";
import { Resend } from "resend";

const FROM = "Verve Run Club <noreply@ververun.club>";

let client: Resend | null = null;
function getClient() {
  if (!client) client = new Resend(process.env.RESEND_API_KEY);
  return client;
}

// Single reusable send path — every transactional email (ticket
// confirmations, announcement broadcasts, payment receipts, ...) goes
// through this rather than each caller touching Resend directly.
export async function sendEmail({
  to,
  cc,
  bcc,
  subject,
  html,
}: {
  to: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  subject: string;
  html: string;
}) {
  if (!process.env.RESEND_API_KEY) {
    console.warn("RESEND_API_KEY not set — skipping email send:", subject);
    return;
  }
  const { error } = await getClient().emails.send({
    from: FROM,
    to,
    cc,
    bcc,
    subject,
    html,
  });
  if (error) throw new Error(error.message);
}
