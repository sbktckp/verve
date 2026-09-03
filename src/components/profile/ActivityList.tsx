import { Mountain, Timer } from "lucide-react";
import { stravaActivities } from "@/lib/mock-data";
import { formatRunDate } from "@/lib/format";

export default function ActivityList() {
  return (
    <div className="space-y-2">
      {stravaActivities.map((a) => (
        <div
          key={a.id}
          className="flex items-center justify-between gap-3 rounded-xl border border-ink/10 bg-white p-3.5"
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{a.name}</p>
            <p className="mt-0.5 text-xs text-ink/45">{formatRunDate(a.date)}</p>
          </div>
          <div className="flex shrink-0 items-center gap-4 text-right">
            <div>
              <p className="text-sm font-semibold text-ink">{a.distanceKm} km</p>
              <p className="flex items-center justify-end gap-1 text-[11px] text-ink/45">
                <Timer className="h-3 w-3" /> {a.paceMinKm} /km
              </p>
            </div>
            <div className="hidden text-xs text-ink/45 sm:flex sm:items-center sm:gap-1">
              <Mountain className="h-3.5 w-3.5" /> {a.elevationM}m
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
