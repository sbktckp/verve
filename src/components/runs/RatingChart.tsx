// Bar chart of how many people gave each score from 1 to 10, plus the average.
// Purely presentational: callers pass counts (index 0 = score 1).
export function summarizeRatings(counts: number[]) {
  let sum = 0;
  let n = 0;
  counts.forEach((c, i) => {
    sum += c * (i + 1);
    n += c;
  });
  return { n, avg: n ? sum / n : null, max: Math.max(1, ...counts) };
}

export default function RatingChart({
  counts,
  title,
  subtitle,
}: {
  counts: number[];
  title: string;
  subtitle: string;
}) {
  const { avg, max } = summarizeRatings(counts);
  return (
    <div className="rounded-xl bg-cream/60 p-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/45">
            {title}
          </p>
          <p className="mt-1 text-sm text-ink/70">{subtitle}</p>
        </div>
        <div className="text-right">
          <p className="font-display text-4xl leading-none text-brick">
            {avg === null ? "–" : avg.toFixed(1)}
          </p>
          <p className="text-[10px] font-bold uppercase tracking-widest text-ink/45">
            Average / 10
          </p>
        </div>
      </div>
      <div
        className="mt-4 flex h-24 items-end gap-1.5"
        role="img"
        aria-label="Number of runners per rating from 1 to 10"
      >
        {counts.map((c, i) => (
          <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <span className="text-[10px] font-bold tabular-nums text-ink/60">
              {c > 0 ? c : ""}
            </span>
            <div
              className="w-full rounded-t bg-brick"
              style={{
                height: `${c === 0 ? 2 : Math.max(6, (c / max) * 100)}%`,
                opacity: c === 0 ? 0.2 : 1,
              }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-1.5">
        {counts.map((_, i) => (
          <span key={i} className="flex-1 text-center text-[10px] font-semibold text-ink/45">
            {i + 1}
          </span>
        ))}
      </div>
    </div>
  );
}
