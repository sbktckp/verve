"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import RunCard from "@/components/runs/RunCard";
import Reveal from "@/components/ui/Reveal";
import { upcomingRuns, pastRuns } from "@/lib/mock-data";

type Tab = "upcoming" | "past";

export default function RunsPage() {
  const [tab, setTab] = useState<Tab>("upcoming");
  const runs = tab === "upcoming" ? upcomingRuns() : pastRuns();

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 sm:px-8 sm:py-14">
      <Reveal>
        <span className="text-xs font-bold uppercase tracking-widest text-brick">
          Calendar
        </span>
        <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
          Runs
        </h1>
      </Reveal>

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

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {runs.map((run, i) => (
          <Reveal key={run.id} delay={Math.min(i * 0.06, 0.3)}>
            <RunCard run={run} />
          </Reveal>
        ))}
      </div>

      {runs.length === 0 && (
        <p className="mt-16 text-center text-sm text-ink/50">
          Nothing here yet.
        </p>
      )}
    </div>
  );
}
