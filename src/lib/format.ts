export function formatRunDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function formatRunDateLong(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  return date.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export const DATE_TBA_LABEL = "Date announced soon";

// A run's date as shown to people. Runs announced before their date is set
// carry a placeholder date that must never be displayed.
export function runDateLabel(
  run: { date: string; dateTba?: boolean },
  long = false
): string {
  if (run.dateTba) return DATE_TBA_LABEL;
  return long ? formatRunDateLong(run.date) : formatRunDate(run.date);
}
