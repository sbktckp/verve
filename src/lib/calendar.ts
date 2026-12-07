// Add-to-calendar helpers: a Google Calendar link and a downloadable .ics
// (Apple Calendar, Outlook and most Android calendars open it directly).

export type CalEvent = {
  title: string;
  start: Date;
  durationMin?: number;
  location?: string;
  description?: string;
  url?: string;
  /** minutes before start for the reminder alarm */
  alarmMin?: number;
};

function stamp(d: Date) {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function esc(s: string) {
  return s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
}

export function googleCalendarUrl(e: CalEvent) {
  const end = new Date(e.start.getTime() + (e.durationMin ?? 60) * 60000);
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: `${stamp(e.start)}/${stamp(end)}`,
    details: [e.description, e.url].filter(Boolean).join("\n\n"),
    location: e.location ?? "",
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

export function downloadIcs(e: CalEvent, filename = "verve-run.ics") {
  const end = new Date(e.start.getTime() + (e.durationMin ?? 60) * 60000);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Verve Run Club//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${stamp(e.start)}-${Math.random().toString(36).slice(2)}@ververun.club`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(e.start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(e.title)}`,
    e.location ? `LOCATION:${esc(e.location)}` : "",
    e.description || e.url
      ? `DESCRIPTION:${esc([e.description, e.url].filter(Boolean).join("\n\n"))}`
      : "",
    e.url ? `URL:${e.url}` : "",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(e.title)}`,
    `TRIGGER:-PT${e.alarmMin ?? 60}M`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter(Boolean);
  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
