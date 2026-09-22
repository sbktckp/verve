import { BarChart3 } from "lucide-react";

type MonthlyStats = {
  totalKm: number;
  totalRuns: number;
  avgPace: string;
  totalTimeLabel: string;
};

// Plain statistics computed from the distance/time/pace the Verve team
// enters after verifying a runner's uploaded Strava screenshot — no AI
// involved, just arithmetic over that data.
function buildInsights(stats: MonthlyStats): string[] {
  if (stats.totalRuns === 0) {
    return [
      "No verified runs yet, lowkey empty in here. Upload a Strava screenshot below to start tracking your stats.",
      "Hydration tip: aim for about 500ml of water 1-2 hours before any run, and sip regularly on runs over 5K.",
    ];
  }

  const tips: string[] = [
    `You've logged ${stats.totalRuns} verified run${stats.totalRuns === 1 ? "" : "s"} totalling ${stats.totalKm} km (${stats.totalTimeLabel}) at an average pace of ${stats.avgPace}/km.`,
  ];

  if (stats.totalRuns >= 2) {
    tips.push(
      `That's an average of ${(stats.totalKm / stats.totalRuns).toFixed(1)} km per run. Keep adding one run a week to build a consistent base.`
    );
  }

  tips.push(
    "Hydration tip: aim for about 500ml of water 1-2 hours before a run, and on anything over 5K, take small sips every 15-20 minutes."
  );
  tips.push(
    "Recovery tip: after a hard or long effort, prioritize an easy day or full rest before your next run."
  );

  return tips;
}

export default function InsightsCard({ stats }: { stats: MonthlyStats }) {
  const tips = buildInsights(stats);

  return (
    <div className="rounded-2xl border border-brick/20 bg-brick/5 p-5">
      <div className="flex items-center gap-2">
        <BarChart3 className="h-4 w-4 text-brick" />
        <p className="text-sm font-semibold text-ink">Your Stats, Explained</p>
      </div>
      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink/80">
        {tips.map((tip, i) => (
          <li key={i} className="flex gap-2">
            <span className="text-brick">•</span>
            <span>{tip}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 pt-1 text-[11px] uppercase tracking-wide text-ink/35">
        Based on your verified stats, not AI-generated.
      </p>
    </div>
  );
}
