"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarPlus, Check } from "lucide-react";
import { clsx } from "clsx";
import { downloadIcs, googleCalendarUrl, type CalEvent } from "@/lib/calendar";

/**
 * "Add to calendar" pill that opens two choices: Google Calendar, or an .ics
 * file for Apple / Outlook / everything else.
 */
export default function AddToCalendar({
  event,
  label = "Add to calendar",
  dark = false,
  align = "left",
  className,
}: {
  event: CalEvent;
  label?: string;
  dark?: boolean;
  /** which edge the menu lines up with; use "right" when the pill sits at the right of the screen */
  align?: "left" | "right";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  function mark() {
    setDone(true);
    setOpen(false);
  }

  const pill = dark
    ? "border-cream/25 bg-cream/10 text-cream hover:bg-cream/20"
    : "border-ink/15 bg-white text-ink hover:border-xmas hover:text-xmas";

  return (
    <div className={clsx("relative inline-block", className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={clsx(
          "btn-fx flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors",
          pill
        )}
      >
        {done ? <Check className="h-3.5 w-3.5" /> : <CalendarPlus className="h-3.5 w-3.5" />}
        {done ? "Added, see you there" : label}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className={clsx(
              "absolute top-full z-30 mt-2 w-52 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border-2 border-ink bg-cream text-ink shadow-[4px_4px_0_0_var(--color-xmas)]",
              align === "right" ? "right-0" : "left-0"
            )}
          >
            <a
              href={googleCalendarUrl(event)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={mark}
              className="flex items-center gap-2 px-4 py-3 text-sm font-semibold hover:bg-xmas/10"
            >
              <span aria-hidden>📅</span> Google Calendar
            </a>
            <button
              type="button"
              onClick={() => {
                downloadIcs(event);
                mark();
              }}
              className="flex w-full items-center gap-2 border-t border-ink/10 px-4 py-3 text-left text-sm font-semibold hover:bg-xmas/10"
            >
              <span aria-hidden>🍎</span> Apple / Outlook (.ics)
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
