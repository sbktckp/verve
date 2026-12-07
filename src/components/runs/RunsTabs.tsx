"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import RunCard from "@/components/runs/RunCard";
import FeaturedRunCard, { isFeatured } from "@/components/runs/FeaturedRunCard";
import { isChristmasRun } from "@/lib/christmasRun";
import Reveal from "@/components/ui/Reveal";
import type { Run } from "@/lib/types";

type Tab = "upcoming" | "past";

export default function RunsTabs({
  upcoming,
  past,
}: {
  upcoming: Run[];
  past: Run[];
}) {
  const [tab, setTab] = useState<Tab>("upcoming");
  const allRuns = tab === "upcoming" ? upcoming : past;
  const featured =
    tab === "upcoming"
      ? (allRuns.find((r) => isChristmasRun(r) && isFeatured(r)) ?? allRuns.find(isFeatured))
      : undefined;
  const runs = allRuns.filter((r) => r !== featured);

  return (
    <>
      <div className="mt-6 inline-flex rounded-full bg-ink/5 p-1">
        {(["upcoming", "past"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="relative rounded-full px-5 py-2 text-sm font-semibold uppercase tracking-wide"
          >
            {tab === t && (
              <motion.div
                layoutId="runs-tab"
                className="absolute inset-0 rounded-full bg-brick"
                transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
              />
            )}
            <span
              className={`relative z-10 ${tab === t ? "text-cream" : "text-ink/60"}`}
            >
              {t === "upcoming" ? "Upcoming" : "Past"}
            </span>
          </button>
        ))}
      </div>

      <div key={tab} className="tab-in mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Plain, not Reveal: it sits at the top of the page, where
            whileInView can leave content stuck faded. */}
        {featured && <FeaturedRunCard run={featured} />}
        {runs.map((run, i) => (
          <Reveal key={run.id} delay={Math.min(i * 0.06, 0.3)}>
            <RunCard run={run} />
          </Reveal>
        ))}
      </div>

      {allRuns.length === 0 && (
        <p className="mt-16 text-center text-sm text-ink/50">
          Nothing here yet, it&apos;s giving empty. Check back soon.
        </p>
      )}
    </>
  );
}
