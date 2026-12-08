// Verve's Christmas run (name still under wraps, listed as "Coming Soon"). Its card, page and link preview all
// get the full festive treatment, keyed off this id / image value.
export const CHRISTMAS_RUN_ID = "christmas-run";
export const CHRISTMAS_IMAGE = "christmas";

export const CHRISTMAS_PERKS = [
  { emoji: "🎀", title: "Wristbands", note: "Exclusive Verve duo bands" },
  { emoji: "🍰", title: "Tiramisu", note: "Free for everyone" },
  { emoji: "🥫", title: "Red Bull", note: "Gives you wings" },
  { emoji: "🏃", title: "The run", note: "A quick 5K with your +1" },
];

export function isChristmasRun(run: { id: string; image: string }) {
  return run.id === CHRISTMAS_RUN_ID || run.image === CHRISTMAS_IMAGE;
}
