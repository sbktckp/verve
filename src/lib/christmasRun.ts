// Verve's Christmas run (name still under wraps, listed as "Coming Soon"). Its card, page and link preview all
// get the full festive treatment, keyed off this id / image value.
export const CHRISTMAS_RUN_ID = "christmas-run";
export const CHRISTMAS_IMAGE = "christmas";

export const CHRISTMAS_PERKS = [
  { emoji: "🎀", title: "Festive wristband", note: "Yours to keep" },
  { emoji: "🏃", title: "The run", note: "Run it with the pack" },
  { emoji: "🍰", title: "Tiramisu", note: "Earned, not given" },
  { emoji: "🎉", title: "Fun", note: "Lots of it, no cap" },
];

export function isChristmasRun(run: { id: string; image: string }) {
  return run.id === CHRISTMAS_RUN_ID || run.image === CHRISTMAS_IMAGE;
}
