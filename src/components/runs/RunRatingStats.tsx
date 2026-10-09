"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import RatingChart, { summarizeRatings } from "@/components/runs/RatingChart";

// Anonymous group chart of the mental health ratings for a run. Only counts
// per score come back from the database, never who gave them. `refreshKey`
// changes when this runner saves their own answer, so the chart updates.
export default function RunRatingStats({
  runId,
  refreshKey,
}: {
  runId: string;
  refreshKey?: unknown;
}) {
  const [counts, setCounts] = useState<number[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    createClient()
      .rpc("run_rating_counts", { p_run_id: runId })
      .then(({ data }) => {
        if (cancelled || !data) return;
        const next = Array.from({ length: 10 }, () => 0);
        for (const row of data as { rating: number; n: number }[]) {
          if (row.rating >= 1 && row.rating <= 10) next[row.rating - 1] = row.n;
        }
        setCounts(next);
      });
    return () => {
      cancelled = true;
    };
  }, [runId, refreshKey]);

  if (!counts) return null;
  const { n } = summarizeRatings(counts);
  if (n === 0) return null;

  return (
    <div className="mt-6">
      <RatingChart
        counts={counts}
        title="How runners rate their mental health"
        subtitle={`${n} runner${n === 1 ? "" : "s"} shared, anonymously`}
      />
    </div>
  );
}
