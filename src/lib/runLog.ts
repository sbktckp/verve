// The numbers a runner can add to a screenshot. They travel in the submission's
// note as one readable line ("5 km · 27:28 · 2026-12-10"), optionally followed
// by their own words, and pre-fill the admin's approval form. They are claims:
// nothing counts until an admin has checked them against the screenshot.
export type RunClaim = { km: string; time: string; date: string; text: string };

const KM = /^(\d{1,3}(?:\.\d{1,2})?) km$/;
const TIME = /^(?:\d{1,2}:)?\d{1,2}:\d{2}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function encodeRunNote({ km, time, date, text }: RunClaim): string | null {
  const facts = [km ? `${km} km` : "", time, date].filter(Boolean).join(" · ");
  return [facts, text.trim()].filter(Boolean).join("\n") || null;
}

export function parseRunNote(note: string | null): RunClaim {
  const claim: RunClaim = { km: "", time: "", date: "", text: "" };
  if (!note) return claim;
  const [first, ...rest] = note.split("\n");
  const parts = first.split(" · ");
  // A free-text note from before this form existed stays as text.
  if (!parts.every((p) => KM.test(p) || TIME.test(p) || DATE.test(p))) {
    return { ...claim, text: note };
  }
  for (const p of parts) {
    const km = p.match(KM);
    if (km) claim.km = km[1];
    else if (DATE.test(p)) claim.date = p;
    else claim.time = p;
  }
  claim.text = rest.join("\n");
  return claim;
}

// Phone number pads have no colon: "2728" reads as 27:28, "10203" as 1:02:03.
export function formatTimeDigits(input: string): string {
  const d = input.replace(/\D/g, "").slice(0, 6);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, -2)}:${d.slice(-2)}`;
  return `${d.slice(0, -4)}:${d.slice(-4, -2)}:${d.slice(-2)}`;
}
