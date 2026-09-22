import { Flame } from "lucide-react";
import { clsx } from "clsx";
import { computeWeeklyStreak, weeklyAttendanceStrip } from "@/lib/streak";
import type { AttendanceEntry } from "@/lib/types";

const STRIP_WEEKS = 10;

export default function StreakCard({
  attendance,
}: {
  attendance: AttendanceEntry[];
}) {
  const dates = attendance.map((a) => a.date);
  const streak = computeWeeklyStreak(dates);
  const strip = weeklyAttendanceStrip(dates, STRIP_WEEKS);

  return (
    <div className="rounded-2xl border border-brick/20 bg-brick/5 p-5">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brick text-cream">
          <Flame className="h-7 w-7" fill="currentColor" fillOpacity={0.25} />
        </div>
        <div>
          <p className="font-display text-3xl leading-none tracking-wide text-ink">
            {streak} {streak === 1 ? "week" : "weeks"}
          </p>
          <p className="mt-1 text-sm text-ink/60">
            Current streak, keep it going · {attendance.length} runs attended all-time
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-end justify-between gap-1.5">
        {strip.map((attended, i) => {
          const isCurrent = i === strip.length - 1;
          return (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <div
                className={clsx(
                  "h-6 w-6 rounded-full transition-colors",
                  attended ? "bg-brick" : "bg-ink/10",
                  isCurrent && "ring-2 ring-brick ring-offset-2 ring-offset-brick/5"
                )}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex justify-between text-[10px] uppercase tracking-wide text-ink/40">
        <span>{STRIP_WEEKS} weeks ago</span>
        <span>This week</span>
      </div>
    </div>
  );
}
