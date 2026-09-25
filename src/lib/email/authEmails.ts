import { SITE_URL } from "@/lib/seo";
import {
  confirmSignupEmail,
  emailChangeEmail,
  emailChangedNoticeEmail,
  inviteEmail,
  magicLinkEmail,
  passwordChangedEmail,
  reauthenticationEmail,
  recoveryEmail,
} from "@/lib/email/templates";

// Shape of the Supabase "Send Email" auth hook payload (only the fields we use).
export type SendEmailHookPayload = {
  user: {
    email: string;
    new_email?: string;
    user_metadata?: { name?: string };
  };
  email_data: {
    token: string;
    token_hash: string;
    email_action_type: string;
    token_new?: string;
    token_hash_new?: string;
    old_email?: string;
  };
};

export type OutgoingEmail = { to: string; subject: string; html: string };

// Where each kind of link lands after the token is verified and the session
// is created. Kept server-side so a crafted redirect can never be injected.
const NEXT_BY_TYPE: Record<string, string> = {
  signup: "/runs",
  invite: "/profile",
  magiclink: "/profile",
  email: "/profile",
  recovery: "/auth/reset",
  email_change: "/profile",
};

// Our own confirm route (not Supabase's /verify) so the link works even when
// the email is opened on a different device or browser than the request.
function confirmUrl(tokenHash: string, type: string) {
  const params = new URLSearchParams({
    token_hash: tokenHash,
    type,
    next: NEXT_BY_TYPE[type] ?? "/profile",
  });
  return `${SITE_URL}/auth/confirm?${params.toString()}`;
}

// Turns one hook call into the email(s) to send. Returns [] for hook events we
// deliberately don't email about, which Supabase treats as success.
export function buildAuthEmails(payload: SendEmailHookPayload): OutgoingEmail[] {
  const { user, email_data: data } = payload;
  const type = data.email_action_type;

  switch (type) {
    case "signup": {
      const { subject, html } = confirmSignupEmail(
        confirmUrl(data.token_hash, "signup"),
        user.user_metadata?.name
      );
      return [{ to: user.email, subject, html }];
    }
    case "recovery": {
      const { subject, html } = recoveryEmail(
        confirmUrl(data.token_hash, "recovery")
      );
      return [{ to: user.email, subject, html }];
    }
    case "magiclink":
    case "email": {
      const { subject, html } = magicLinkEmail(
        confirmUrl(data.token_hash, type),
        data.token
      );
      return [{ to: user.email, subject, html }];
    }
    case "invite": {
      const { subject, html } = inviteEmail(confirmUrl(data.token_hash, "invite"));
      return [{ to: user.email, subject, html }];
    }
    case "reauthentication": {
      const { subject, html } = reauthenticationEmail(data.token);
      return [{ to: user.email, subject, html }];
    }
    case "email_change": {
      const newEmail = user.new_email ?? user.email;
      // Supabase's field naming is reversed for email changes: with secure
      // email change on, token_hash_new goes to the CURRENT address and
      // token_hash to the NEW one. Off, a single email goes to the new address.
      if (data.token_hash && data.token_hash_new) {
        const toCurrent = emailChangeEmail(
          confirmUrl(data.token_hash_new, "email_change"),
          user.email,
          newEmail,
          "current"
        );
        const toNew = emailChangeEmail(
          confirmUrl(data.token_hash, "email_change"),
          user.email,
          newEmail,
          "new"
        );
        return [
          { to: user.email, subject: toCurrent.subject, html: toCurrent.html },
          { to: newEmail, subject: toNew.subject, html: toNew.html },
        ];
      }
      const only = emailChangeEmail(
        confirmUrl(data.token_hash || data.token_hash_new || "", "email_change"),
        user.email,
        newEmail,
        "new"
      );
      return [{ to: newEmail, subject: only.subject, html: only.html }];
    }
    case "password_changed_notification": {
      const { subject, html } = passwordChangedEmail();
      return [{ to: user.email, subject, html }];
    }
    case "email_changed_notification": {
      // Tell the previous address, so a hijacked change cannot go unnoticed.
      const { subject, html } = emailChangedNoticeEmail(user.email);
      return [{ to: data.old_email || user.email, subject, html }];
    }
    default:
      return [];
  }
}
