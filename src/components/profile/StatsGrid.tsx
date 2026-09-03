import { Flame, Gauge, Route, TrendingUp } from "lucide-react";
import { monthlyStats } from "@/lib/mock-data";

const stats = [
  { icon: Route, label: "This month", value: `${monthlyStats.totalKm} km` },
  { icon: Flame, label: "Runs logged", value: `${monthlyStats.totalRuns}` },
  { icon: Gauge, label: "Avg pace", value: `${monthlyStats.avgPace} /km` },
  { icon: TrendingUp, label: "Longest run", value: `${monthlyStats.longestKm} km` },
];

export default function StatsGrid() {
  return (
    <div className="flex snap-x gap-3 overflow-x-auto pb-2 no-scrollbar sm:grid sm:grid-cols-4 sm:overflow-visible">
      {stats.map((s) => (
        <div
          key={s.label}
          className="w-[42vw] shrink-0 snap-start rounded-2xl border border-ink/10 bg-white p-4 sm:w-auto"
        >
          <s.icon className="h-4 w-4 text-brick" />
          <p className="mt-3 font-display text-2xl leading-none text-ink">
            {s.value}
          </p>
          <p className="mt-1 text-[11px] uppercase tracking-wide text-ink/45">
            {s.label}
          </p>
        </div>
      ))}
    </div>
  );
}
