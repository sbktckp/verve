import type { Run } from "@/lib/types";

const wrapper = (title: string, bodyHtml: string) => `
<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px">
  <h1 style="font-size:20px;color:#b23226;margin:0 0 16px">${title}</h1>
  ${bodyHtml}
  <p style="margin-top:32px;font-size:12px;color:#888">Verve Run Club</p>
</div>`;

export function ticketConfirmationEmail(run: Run, bibNumber: string) {
  return {
    subject: `You're in — ${run.title}`,
    html: wrapper(
      "You're registered!",
      `
      <p style="font-size:14px;color:#333">Your spot for <strong>${run.title}</strong> is confirmed.</p>
      <table style="font-size:14px;color:#333;margin-top:16px">
        <tr><td style="padding:4px 12px 4px 0;color:#888">Bib number</td><td><strong>${bibNumber}</strong></td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:#888">Date</td><td>${run.date}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:#888">Time</td><td>${run.time}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:#888">Location</td><td>${run.location}</td></tr>
      </table>
      <p style="margin-top:16px;font-size:13px;color:#888">Show your in-app ticket at check-in — no printout needed.</p>
      `
    ),
  };
}

export function paymentReceiptEmail(run: Run, amountInr: number) {
  return {
    subject: `Receipt — ${run.title}`,
    html: wrapper(
      "Payment received",
      `
      <p style="font-size:14px;color:#333">Thanks for registering for <strong>${run.title}</strong>.</p>
      <table style="font-size:14px;color:#333;margin-top:16px">
        <tr><td style="padding:4px 12px 4px 0;color:#888">Amount paid</td><td><strong>₹${amountInr}</strong></td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:#888">Run</td><td>${run.title}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:#888">Date</td><td>${run.date}</td></tr>
      </table>
      `
    ),
  };
}

export function welcomeEmail(name: string) {
  return {
    subject: "Welcome to Verve Run Club",
    html: wrapper(
      `Welcome, ${name}`,
      `
      <p style="font-size:14px;color:#333">You're in. Verve is one of East India's leading running clubs, built on structured training, race-day events, and a community for every pace.</p>
      <p style="font-size:14px;color:#333;margin-top:12px">Head to the Runs tab to find your first session.</p>
      `
    ),
  };
}

export function raceStartEmail(run: Run, bibNumber: string) {
  return {
    subject: `You're off! — ${run.title}`,
    html: wrapper(
      "All the best!",
      `
      <p style="font-size:14px;color:#333">Your timer for <strong>${run.title}</strong> just started (Bib ${bibNumber}). Go get it!</p>
      `
    ),
  };
}

export function raceCompletionEmail(
  run: Run,
  elapsedLabel: string,
  paceLabel: string
) {
  return {
    subject: `You finished — ${run.title}`,
    html: wrapper(
      "Nice run!",
      `
      <p style="font-size:14px;color:#333">You completed <strong>${run.title}</strong> (${run.distanceKm} km).</p>
      <table style="font-size:14px;color:#333;margin-top:16px">
        <tr><td style="padding:4px 12px 4px 0;color:#888">Time</td><td><strong>${elapsedLabel}</strong></td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:#888">Pace</td><td><strong>${paceLabel}/km</strong></td></tr>
      </table>
      <p style="margin-top:16px;font-size:13px;color:#888">Your stats are already updated on your Verve profile.</p>
      `
    ),
  };
}

export function announcementEmail(title: string, body: string) {
  return {
    subject: `Verve: ${title}`,
    html: wrapper(
      title,
      `<p style="font-size:14px;color:#333;white-space:pre-line">${body}</p>`
    ),
  };
}
