import type { Run } from "@/lib/types";

const SITE_URL = "https://ververun.club";
const LOGO_URL = `${SITE_URL}/brand/logo-cream.png`;
const INSTAGRAM_URL = "https://www.instagram.com/verve.runclub/";

const BRICK = "#b23226";
const BRICK_DARK = "#8f2720";
const CREAM = "#f0e4cc";
const CREAM_DIM = "#e3d4b3";
const INK = "#1a1512";
const SUPPORT_EMAIL = "patilsmit2006@gmail.com";

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Shared shell every email renders inside: brick header with the Verve
// mark, a cream card for the message, and a footer linking back to the
// site/Instagram. Table-based and inline-styled throughout since email
// clients (Outlook especially) don't reliably support modern CSS.
function wrapper(
  eyebrow: string,
  headline: string,
  bodyHtml: string,
  preheader?: string
) {
  const hidden = preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:${CREAM_DIM}">${preheader}${"&nbsp;&zwnj;".repeat(40)}</div>`
    : "";
  return `
${hidden}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM_DIM};padding:32px 16px;font-family:Helvetica,Arial,sans-serif">
  <tr>
    <td align="center">
      <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="width:480px;max-width:100%;background:${CREAM};border-radius:16px;overflow:hidden">
        <tr>
          <td align="center" style="background:${BRICK};padding:28px 24px">
            <img src="${LOGO_URL}" alt="Verve" height="28" style="height:28px;display:block" />
          </td>
        </tr>
        <tr>
          <td style="padding:32px 28px 8px">
            <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${BRICK}">${eyebrow}</p>
            <h1 style="margin:0 0 18px;font-size:24px;line-height:1.15;color:${INK};font-family:Georgia,'Times New Roman',serif">${headline}</h1>
            ${bodyHtml}
          </td>
        </tr>
        <tr>
          <td style="padding:24px 28px 28px">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(26,21,18,0.12);padding-top:18px">
              <tr>
                <td style="font-size:12px;color:rgba(26,21,18,0.55)">
                  <a href="${SITE_URL}" style="color:${BRICK_DARK};text-decoration:none;font-weight:600">ververun.club</a>
                  &nbsp;·&nbsp;
                  <a href="${INSTAGRAM_URL}" style="color:${BRICK_DARK};text-decoration:none;font-weight:600">Instagram</a>
                  <br /><br />
                  Verve Run Club · Bhubaneswar, Odisha
                  <br />
                  <a href="${SITE_URL}/privacy" style="color:rgba(26,21,18,0.55)">Privacy</a>
                  &nbsp;·&nbsp;
                  Need help? <a href="mailto:${SUPPORT_EMAIL}" style="color:rgba(26,21,18,0.55)">${SUPPORT_EMAIL}</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>`;
}

function detailTable(rows: [string, string][]) {
  return `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0;background:${CREAM_DIM};border-radius:10px">
        ${rows
          .map(
            ([label, value]) => `
        <tr>
          <td style="padding:10px 16px;font-size:13px;color:rgba(26,21,18,0.55)">${label}</td>
          <td style="padding:10px 16px;font-size:13px;color:${INK};font-weight:700;text-align:right">${value}</td>
        </tr>`
          )
          .join("")}
      </table>`;
}

function note(text: string) {
  return `<p style="margin:16px 0 0;font-size:13px;line-height:1.5;color:rgba(26,21,18,0.55)">${text}</p>`;
}

function paragraph(text: string) {
  return `<p style="margin:0;font-size:15px;line-height:1.6;color:${INK}">${text}</p>`;
}

// Bulletproof CTA: a padded table cell so the brick fill survives Outlook.
function button(url: string, label: string) {
  return `
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 8px">
        <tr>
          <td style="background:${BRICK};border-radius:999px">
            <a href="${url}" style="display:inline-block;padding:14px 32px;font-size:14px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${CREAM};text-decoration:none">${label}</a>
          </td>
        </tr>
      </table>`;
}

// Fallback for clients that block buttons, and for copy-pasting into another browser.
function linkFallback(url: string) {
  return `<p style="margin:12px 0 0;font-size:12px;line-height:1.5;color:rgba(26,21,18,0.55)">Button not working? Paste this link into your browser:<br /><a href="${url}" style="color:${BRICK_DARK};word-break:break-all">${url}</a></p>`;
}

function codeBox(code: string) {
  return `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:22px 0;background:${CREAM_DIM};border-radius:12px">
        <tr>
          <td align="center" style="padding:20px 16px;font-family:'Courier New',monospace;font-size:34px;font-weight:700;letter-spacing:0.35em;color:${INK}">${escapeHtml(code)}</td>
        </tr>
      </table>`;
}

export function ticketConfirmationEmail(run: Run, bibNumber: string) {
  return {
    subject: `You're locked in: ${run.title}`,
    html: wrapper(
      "Registration confirmed",
      "Bestie, you're in!",
      `
      ${paragraph(`Your spot for <strong>${run.title}</strong> is officially secured. Certified runner era starts now.`)}
      ${detailTable([
        ["Bib number", bibNumber],
        ["Date", run.dateTba ? "Announced soon" : run.date],
        ["Time", run.time],
        ["Location", run.location],
      ])}
      ${note("Just flash your in-app ticket at check-in, no printout needed, we're not that old school.")}
      `
    ),
  };
}

// Solo sign-up on a duo run: the ticket is issued now, the plus-one comes later.
export function soloTicketEmail(run: Run, bibNumber: string) {
  return {
    subject: `You're in: ${run.title}`,
    html: wrapper(
      "Registration confirmed",
      "You're in, plus-one coming up",
      `
      ${paragraph(`Your spot for <strong>${run.title}</strong> is secured. You signed up without a plus-one, so a place is saved for the running partner we match you with. Your ticket is one ticket at the full price, nothing extra to pay.`)}
      ${detailTable([
        ["Bib number", bibNumber],
        ["Date", run.dateTba ? "Announced soon" : run.date],
        ["Time", run.time],
        ["Location", run.location],
      ])}
      ${paragraph("We'll email you as soon as your plus-one is assigned, and they'll get their own ticket. If you already know who you'd like to run with, just reply to this email with their name.")}
      ${note("Your in-app ticket works for check-in right away, no printout needed.")}
      `
    ),
  };
}

// Sent to each half of a duo ticket: who they're paired with, plus their own
// bib. `paidByThem` flips the copy between the payer and the plus-one.
export function duoPairedEmail(
  run: Run,
  {
    partnerName,
    bibNumber,
    partnerBib,
    paidByThem,
  }: {
    partnerName: string;
    bibNumber: string;
    partnerBib: string;
    paidByThem: boolean;
  }
) {
  const partner = escapeHtml(partnerName);
  return {
    subject: `You're paired with ${partnerName} for ${run.title} 🎄`,
    html: wrapper(
      "Duo confirmed",
      `You &amp; ${partner}, one-to-one`,
      `
      ${paragraph(
        paidByThem
          ? `You just locked in a duo ticket for <strong>${run.title}</strong>. You're paired one-to-one with <strong>${partner}</strong>, and they've got their own ticket in their Verve account too.`
          : `<strong>${partner}</strong> just got you a spot for <strong>${run.title}</strong>. You're paired one-to-one with them. Your ticket is already waiting in your Verve account, nothing to pay.`
      )}
      ${detailTable([
        ["Your bib", bibNumber],
        [`${partner}'s bib`, partnerBib],
        ["Date", run.dateTba ? "Announced soon" : run.date],
        ["Time", run.time],
        ["Location", run.location],
      ])}
      ${button(`${SITE_URL}/runs/${run.id}`, "See your ticket")}
      ${note("Wristband, the run, tiramisu and fun are on us. Show your in-app ticket at check-in.")}
      `,
      `Your ${escapeHtml(run.title)} duo partner: ${partner}`
    ),
  };
}

export function paymentReceiptEmail(run: Run, amountInr: number) {
  return {
    subject: `Receipt: ${run.title}`,
    html: wrapper(
      "Payment received",
      "Payment secured, no cap",
      `
      ${paragraph(`Here's your receipt for <strong>${run.title}</strong>. Money well spent, honestly.`)}
      ${detailTable([
        ["Amount paid", `₹${amountInr}`],
        ["Run", run.title],
        ["Date", run.dateTba ? "Announced soon" : run.date],
      ])}
      `
    ),
  };
}

export function welcomeEmail(name: string) {
  return {
    subject: "Welcome to the Verve fam",
    html: wrapper(
      "Welcome to the club",
      `Heyy, ${escapeHtml(name)}`,
      `
      ${paragraph("You're officially part of Verve, one of East India's most active running communities. Structured training, race day energy, a whole community that shows up for you. Main character running arc, loading.")}
      ${note("Hop into the Runs tab and lock in your first session, let's gooo.")}
      `
    ),
  };
}

export function raceStartEmail(run: Run, bibNumber: string) {
  return {
    subject: `Go time: ${run.title}`,
    html: wrapper(
      "Timer started",
      "It's giving race day",
      `
      ${paragraph(`Your timer for <strong>${run.title}</strong> just started (Bib ${bibNumber}). Go get it, we believe in you fr.`)}
      `
    ),
  };
}

export function raceCompletionEmail(
  run: Run,
  elapsedLabel: string,
  paceLabel: string,
  distanceKm: number = run.distanceKm
) {
  return {
    subject: `You ate: ${run.title}`,
    html: wrapper(
      "Run complete",
      "You absolutely ate that",
      `
      ${paragraph(`You just completed <strong>${run.title}</strong> (${distanceKm} km). No notes.`)}
      ${detailTable([
        ["Time", elapsedLabel],
        ["Pace", `${paceLabel}/km`],
      ])}
      ${note("Your stats are already updated on your Verve profile, go admire your work.")}
      `
    ),
  };
}

export function turfSocial2ReminderEmail(run: Run, name?: string) {
  const who = name ? escapeHtml(name.trim().split(" ")[0]) : "bestie";
  return {
    subject: "You ran Turf Social 1.0. 2.0 needs you too",
    html: wrapper(
      "Don't miss round two",
      `${who}, we saved you a spot`,
      `
      ${paragraph(`You pulled up for <strong>Verve Turf Social</strong>, but we don't see you registered for <strong>${run.title}</strong> yet. Same energy, bigger turf session, don't sit this one out.`)}
      ${detailTable([
        ["Date", "2 Oct 2026"],
        ["Time", run.time],
        ["Route", run.location],
        ["Distance", `${run.distanceKm} km`],
      ])}
      ${button(`${SITE_URL}/runs/${run.id}`, "Register now")}
      ${note("Early bird seats go fast and the price hikes as they fill, so lock in before it's not funny anymore.")}
      `,
      `Register for ${run.title} before the early bird price is gone.`
    ),
  };
}

export function announcementEmail(title: string, body: string) {
  return {
    subject: `Verve: ${title}`,
    html: wrapper(
      "Community announcement",
      title,
      `<p style="margin:0;font-size:15px;line-height:1.6;color:${INK};white-space:pre-line">${body}</p>`
    ),
  };
}

// ── Account / security emails ─────────────────────────────────────────────
// Sent through the Supabase "Send Email" auth hook (see
// src/app/api/auth/send-email/route.ts), so they share this shell.

export function confirmSignupEmail(url: string, name?: string) {
  const who = name ? escapeHtml(name) : "runner";
  return {
    subject: "Confirm your email to join Verve",
    html: wrapper(
      "One last step",
      `Bestie ${who}, confirm it`,
      `
      ${paragraph("You're one tap away from the pack. Hit the button and we'll sign you straight in, no extra login needed. Main character running arc, loading.")}
      ${button(url, "Confirm my email")}
      ${note("Link's good for 24 hours. Didn't sign up for Verve? Ignore this, no drama.")}
      ${linkFallback(url)}
      `,
      "Confirm your email to finish joining Verve Run Club."
    ),
  };
}

export function recoveryEmail(url: string) {
  return {
    subject: "Reset your Verve password",
    html: wrapper(
      "Password reset",
      "Forgot your password? It happens",
      `
      ${paragraph("No stress, we got you. Tap the button, pick a new password, and you're back on the track in a minute.")}
      ${button(url, "Reset password")}
      ${note("Link expires in 1 hour and works once. Didn't ask for this? Ignore it, your password stays exactly as it is, no cap.")}
      ${linkFallback(url)}
      `,
      "Choose a new password for your Verve account."
    ),
  };
}

export function magicLinkEmail(url: string, code: string) {
  return {
    subject: "Your Verve sign-in link",
    html: wrapper(
      "Sign in",
      "Your one-tap login",
      `
      ${paragraph("Tap the button and you're in. On a different device? Type this code instead:")}
      ${codeBox(code)}
      ${button(url, "Sign in to Verve")}
      ${note("Link and code expire in 1 hour. Wasn't you? Ignore this and stay safe.")}
      ${linkFallback(url)}
      `,
      `Your Verve sign-in code is ${escapeHtml(code)}.`
    ),
  };
}

export function emailChangeEmail(
  url: string,
  currentEmail: string,
  newEmail: string,
  audience: "current" | "new"
) {
  const change = `${detailTable([
    ["From", escapeHtml(currentEmail)],
    ["To", escapeHtml(newEmail)],
  ])}`;
  return {
    subject: "Confirm your new Verve email address",
    html: wrapper(
      "Email change",
      "Switching emails? Confirm it",
      `
      ${paragraph(
        audience === "current"
          ? "Someone asked to change the email on your Verve account. If that was you, approve it below."
          : "One tap and this address becomes the email on your Verve account."
      )}
      ${change}
      ${button(url, "Confirm change")}
      ${note("Didn't request this? Ignore it and your account stays as is. If something feels off, reset your password.")}
      ${linkFallback(url)}
      `,
      "Confirm the email change on your Verve account."
    ),
  };
}

export function reauthenticationEmail(code: string) {
  return {
    subject: "Your Verve verification code",
    html: wrapper(
      "Security check",
      "Quick vibe check",
      `
      ${paragraph("Just making sure it's really you. Enter this code on Verve to finish up:")}
      ${codeBox(code)}
      ${note("Code expires in 10 minutes. Never share it with anyone, Verve will never ask for it. Didn't request it? Ignore this.")}
      `,
      `Your Verve verification code is ${escapeHtml(code)}.`
    ),
  };
}

export function inviteEmail(url: string) {
  return {
    subject: "You're invited to Verve Run Club",
    html: wrapper(
      "Invitation",
      "You've got a spot, bestie",
      `
      ${paragraph("You've been invited to Verve, East India's most active running community. Accept the invite, set up your account, and come run with us.")}
      ${button(url, "Accept invite")}
      ${note("Invite expires in 24 hours. Not expecting it? Ignore this, no worries.")}
      ${linkFallback(url)}
      `,
      "Accept your invite to Verve Run Club."
    ),
  };
}

export function passwordChangedEmail() {
  return {
    subject: "Your Verve password was changed",
    html: wrapper(
      "Security notice",
      "Password updated, all good?",
      `
      ${paragraph("The password on your Verve account was just changed. If that was you, you're all set, nothing more to do.")}
      ${note(`If you didn't do this, reset your password right away from the sign-in page and email us at ${SUPPORT_EMAIL}.`)}
      ${button(`${SITE_URL}/auth`, "Go to sign in")}
      `,
      "The password on your Verve account was changed."
    ),
  };
}

export function emailChangedNoticeEmail(newEmail: string) {
  return {
    subject: "Your Verve email address was changed",
    html: wrapper(
      "Security notice",
      "Email updated, was that you?",
      `
      ${paragraph("The email on your Verve account was just changed. If that was you, you're all set.")}
      ${detailTable([["New email", escapeHtml(newEmail)]])}
      ${note(`If you didn't do this, someone else may have access to your account. Email us right away at ${SUPPORT_EMAIL}.`)}
      `,
      "The email on your Verve account was changed."
    ),
  };
}
