import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ADMIN_EMAILS } from "@/lib/admin";
import { buildAuthEmails, type SendEmailHookPayload } from "@/lib/email/authEmails";
import { welcomeEmail } from "@/lib/email/templates";

const SAMPLE_USER = {
  email: "runner@example.com",
  new_email: "new.address@example.com",
  user_metadata: { name: "Aditi" },
};

function sample(
  type: string,
  extra: Partial<SendEmailHookPayload["email_data"]> = {}
): SendEmailHookPayload {
  return {
    user: SAMPLE_USER,
    email_data: {
      token: "482913",
      token_hash: "sample-token-hash",
      email_action_type: type,
      ...extra,
    },
  };
}

// Every email renders through the same builder the live auth hook uses.
function previews() {
  const first = (p: SendEmailHookPayload) => buildAuthEmails(p)[0];
  return [
    { label: "Confirm sign up", ...first(sample("signup")) },
    { label: "Reset password", ...first(sample("recovery")) },
    { label: "Magic link / OTP", ...first(sample("magiclink")) },
    {
      label: "Change email (to new address)",
      ...first(sample("email_change")),
    },
    { label: "Reauthentication", ...first(sample("reauthentication")) },
    { label: "Invite user", ...first(sample("invite")) },
    {
      label: "Password changed notice",
      ...first(sample("password_changed_notification")),
    },
    {
      label: "Email changed notice",
      ...first(sample("email_changed_notification", { old_email: "old.address@example.com" })),
    },
    { label: "Welcome (existing)", to: "", ...welcomeEmail("Aditi") },
  ];
}

export default async function EmailPreviewPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email || !ADMIN_EMAILS.includes(user.email)) {
    redirect("/");
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 sm:px-8 sm:py-14">
      <span className="text-xs font-bold uppercase tracking-widest text-brick">
        Admin
      </span>
      <h1 className="mt-2 font-display text-4xl tracking-tight text-ink sm:text-5xl">
        Email previews
      </h1>
      <p className="mt-3 max-w-xl text-sm text-ink/60">
        Sample data through the same code that sends the real emails. Links here
        point at the live site and won&apos;t work.
      </p>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        {previews().map((p) => (
          <section key={p.label}>
            <h2 className="font-display text-xl tracking-wide text-ink">
              {p.label}
            </h2>
            <p className="mb-3 mt-1 text-sm text-ink/60">Subject: {p.subject}</p>
            <iframe
              title={`${p.label} preview`}
              srcDoc={p.html}
              sandbox=""
              className="h-[760px] w-full rounded-2xl border border-ink/10 bg-white"
            />
          </section>
        ))}
      </div>
    </div>
  );
}
