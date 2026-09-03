import { differenceInCalendarDays, parseISO } from "date-fns";

/**
 * Consecutive weeks (ending with the current week) that contain at least
 * one attended run. Week 0 is the 7-day window ending today.
 */
export function computeWeeklyStreak(dates: string[], today: Date = new Date()): number {
  const weeksWithRun = new Set(
    dates.map((d) => Math.floor(differenceInCalendarDays(today, parseISO(d)) / 7))
  );
  let streak = 0;
  while (weeksWithRun.has(streak)) streak++;
  return streak;
}

/** Whether each of the last `count` weeks (oldest first) had an attended run. */
export function weeklyAttendanceStrip(
  dates: string[],
  count: number,
  today: Date = new Date()
): boolean[] {
  const weeksWithRun = new Set(
    dates.map((d) => Math.floor(differenceInCalendarDays(today, parseISO(d)) / 7))
  );
  return Array.from({ length: count }, (_, i) => weeksWithRun.has(count - 1 - i));
}
