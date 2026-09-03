"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import { monthlyStats } from "@/lib/mock-data";

const MOCK_INSIGHT = `You've logged ${monthlyStats.totalRuns} runs and ${monthlyStats.totalKm} km this month — solid, consistent volume. Your average pace of ${monthlyStats.avgPace}/km holds steady across easy and tempo days, which suggests room to push one session a week into a harder effort.

Your longest run this month was ${monthlyStats.longestKm} km. To build toward the Trail Half, add a weekly long run that grows by ~1 km every two weeks, and keep at least one full rest day after it.

Suggestion: pair your Tuesday tempo with a short shakeout the day before — your pace tends to dip when tempo follows a rest day rather than an easy day.`;

/**
 * Calls a mock endpoint standing in for a Supabase Edge Function that would
 * forward Strava data to an AI API. Falls back to a canned response when no
 * AI_API_KEY is configured — which is always true in this frontend-only demo.
 */
async function fetchInsight(): Promise<string> {
  await new Promise((r) => setTimeout(r, 1600));
  return MOCK_INSIGHT;
}

export default function AIInsights() {
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [insight, setInsight] = useState("");

  async function generate() {
    setState("loading");
    const text = await fetchInsight();
    setInsight(text);
    setState("done");
  }

  return (
    <div className="rounded-2xl border border-brick/20 bg-brick/5 p-5">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-brick" />
        <p className="text-sm font-semibold text-ink">AI Insights</p>
      </div>

      <AnimatePresence mode="wait">
        {state === "idle" && (
          <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="mt-2 text-sm text-ink/60">
              Get a personalized read on your training, generated from your
              recent Strava activity.
            </p>
            <Button
              onClick={generate}
              variant="outline-brick"
              size="md"
              className="mt-4"
            >
              Generate Insights
            </Button>
          </motion.div>
        )}

        {state === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 flex items-center gap-3 text-sm text-ink/60"
          >
            <Spinner className="h-5 w-5" />
            Analyzing your recent runs…
          </motion.div>
        )}

        {state === "done" && (
          <motion.div
            key="done"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 space-y-3 whitespace-pre-line text-sm leading-relaxed text-ink/80"
          >
            {insight}
            <p className="pt-1 text-[11px] uppercase tracking-wide text-ink/35">
              Placeholder response — connect an AI API key to generate real
              insights.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
