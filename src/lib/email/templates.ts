import type { Run } from "@/lib/types";

const SITE_URL = "https://ververun.club";
const LOGO_URL = `${SITE_URL}/brand/logo-cream.png`;
const INSTAGRAM_URL = "https://www.instagram.com/verve.runclub/";

const BRICK = "#b23226";
const BRICK_DARK = "#8f2720";
const CREAM = "#f0e4cc";
const CREAM_DIM = "#e3d4b3";
const INK = "#1a1512";

// Shared shell every email renders inside: brick header with the Verve
// mark, a cream card for the message, and a footer linking back to the
// site/Instagram. Table-based and inline-styled throughout since email
// clients (Outlook especially) don't reliably support modern CSS.
function wrapper(eyebrow: string, headline: string, bodyHtml: string) {
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM_DIM};padding:32px 16px;font-family:Helvetica,Arial,sans-serif">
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
                  Verve Run Club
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
        ["Date", run.date],
        ["Time", run.time],
        ["Location", run.location],
      ])}
      ${note("Just flash your in-app ticket at check-in, no printout needed, we're not that old school.")}
      `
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
        ["Date", run.date],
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
      `Heyy, ${name}`,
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
