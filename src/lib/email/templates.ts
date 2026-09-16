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

export function announcementEmail(title: string, body: string) {
  return {
    subject: `Verve: ${title}`,
    html: wrapper(
      title,
      `<p style="font-size:14px;color:#333;white-space:pre-line">${body}</p>`
    ),
  };
}
