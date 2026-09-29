"use client";

import { useEffect, useState } from "react";
import { Eye, Lock, Zap } from "lucide-react";
import GrainOverlay from "@/components/ui/GrainOverlay";
import Sunburst from "@/components/ui/Sunburst";
import Button from "@/components/ui/Button";
import { useAuth } from "@/lib/store";
import { createClient } from "@/lib/supabase/client";

// The reveal drops 11:59 PM IST, 4 Oct 2026 — before the event itself,
// which is on 11 Oct.
const TARGET = new Date("2026-10-04T23:59:00+05:30").getTime();

const REDACTED = ["▓▓▓▓▓▓ ▓▓▓ ▓▓▓▓▓▓▓▓", "▓▓ ▓▓▓▓▓▓▓, ▓▓▓▓▓▓▓ ▓▓▓▓", "▓▓▓▓ ▓▓▓▓▓▓ ▓▓▓▓▓▓▓▓▓"];

// Only the first wave gets special pricing. Framing only — actual
// discounts are honored manually off the /admin/mystery list.
const EARLY_ACCESS_CAP = 20;

function useCountdown(target: number) {
  const [remaining, setRemaining] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setRemaining(Math.max(0, target - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);
  return remaining;
}

// Cycles a codename through scrambled characters before settling, like a
// terminal decrypting a string. Purely decorative.
function useGlitchText(text: string, everyMs = 3400) {
  const [display, setDisplay] = useState(text);
  useEffect(() => {
    const glyphs = "!<>-_\\/[]{}—=+*^?#";
    let frame = 0;
    let raf: ReturnType<typeof setInterval> | null = null;
    const scramble = () => {
      let iterations = 0;
      raf = setInterval(() => {
        setDisplay(
          text
            .split("")
            .map((ch, i) => {
              if (ch === " ") return " ";
              if (i < iterations) return text[i];
              return glyphs[Math.floor(Math.random() * glyphs.length)];
            })
            .join("")
        );
        iterations += 1;
        if (iterations > text.length) {
          if (raf) clearInterval(raf);
          setDisplay(text);
        }
      }, 35);
    };
    const id = setInterval(scramble, everyMs);
    frame = window.setTimeout(scramble, 900);
    return () => {
      clearInterval(id);
      clearTimeout(frame);
      if (raf) clearInterval(raf);
    };
  }, [text, everyMs]);
  return display;
}

export default function MysteryCard() {
  const { user, ready } = useAuth();
  const remaining = useCountdown(TARGET);
  const codename = useGlitchText("EVENT_0X11");
  const [interested, setInterested] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [rank, setRank] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.rpc("mystery_interest_count").then(({ data }) => {
      const n = Number(data);
      if (!Number.isNaN(n)) setCount(n);
    });
    if (!user) return;
    supabase
      .from("mystery_interest")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setInterested(true);
          supabase.rpc("mystery_interest_rank").then(({ data: r }) => {
            const n = Number(r);
            if (!Number.isNaN(n)) setRank(n);
          });
        }
      });
  }, [user]);

  async function markInterested() {
    if (!user || submitting || interested) return;
    setSubmitting(true);
    const supabase = createClient();
    const { error } = await supabase.from("mystery_interest").upsert(
      {
        user_id: user.id,
        user_email: user.email,
        user_name: user.name,
      },
      { onConflict: "user_id", ignoreDuplicates: true }
    );
    setSubmitting(false);
    if (!error) {
      setInterested(true);
      setCount((c) => (c === null ? c : c + 1));
      const { data: r } = await supabase.rpc("mystery_interest_rank");
      const n = Number(r);
      if (!Number.isNaN(n)) setRank(n);
    }
  }

  if (remaining === null) return null;
  const totalSeconds = Math.floor(remaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const arrived = remaining === 0;

  const spotsLeft =
    count === null ? null : Math.max(0, EARLY_ACCESS_CAP - count);
  const discountOpen = spotsLeft === null || spotsLeft > 0;

  return (
    <div className="relative col-span-full">
      <div className="absolute -inset-1.5 animate-pulse rounded-[30px] bg-gradient-to-r from-amber-400 via-brick to-amber-400 opacity-40 blur-lg" />
      <div className="relative overflow-hidden rounded-3xl border-2 border-amber-400/70 bg-ink text-cream shadow-2xl">
      <GrainOverlay />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, #fff 0px, #fff 1px, transparent 1px, transparent 3px)",
        }}
      />
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 text-brick opacity-10">
        <Sunburst spin spikes={16} className="h-full w-full" />
      </div>

      <div className="relative p-6 sm:p-9">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brick/40 bg-brick/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-brick-light">
            <Lock className="h-3 w-3" /> Classified
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-cream/50">
            <Eye className="h-3 w-3" /> Verve eyes only
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-amber-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-amber-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-300" />
            </span>
            {discountOpen ? "Special pricing, limited" : "Special pricing, claimed out"}
          </span>
        </div>

        <p className="mt-5 font-mono text-xs uppercase tracking-[0.3em] text-cream/40">
          {codename}
        </p>
        <h2 className="mt-2 font-display text-4xl uppercase leading-[0.95] tracking-tight sm:text-6xl">
          Something is coming
        </h2>

        <div className="mt-4 space-y-1.5">
          {REDACTED.map((line, i) => (
            <p
              key={i}
              className="select-none font-mono text-sm tracking-widest text-cream/25"
              style={{ animationDelay: `${i * 0.4}s` }}
            >
              {line}
            </p>
          ))}
        </div>

        <p className="mt-5 max-w-md text-sm text-cream/70">
          We can&apos;t say what it is. We can say it&apos;s bigger than a run,
          the reveal drops{" "}
          <span className="font-bold text-cream">11:59 PM, 4 October</span>,
          the event itself is{" "}
          <span className="font-bold text-cream">11 October 2026</span>, and
          the pack that shows up will not be the same pack that leaves.
          No cap.
        </p>

        <p className="mt-3 max-w-md text-sm text-amber-300">
          <span className="font-bold">The catch:</span> the first{" "}
          {EARLY_ACCESS_CAP} to tap in get special pricing, and find out what
          this actually is a full 20 hours before everyone else. Everyone
          after finds out the normal way, at the normal price.
          {spotsLeft !== null && (
            <span className="block font-bold text-amber-200">
              {spotsLeft > 0
                ? `Only ${spotsLeft} spot${spotsLeft === 1 ? "" : "s"} left.`
                : "All spots are gone."}
            </span>
          )}
        </p>

        <div className="mt-6 flex items-end gap-3">
          {arrived ? (
            <p className="font-display text-2xl uppercase tracking-wide text-brick-light">
              It&apos;s out. Watch this space.
            </p>
          ) : (
            [
              { v: days, l: "Days" },
              { v: hours, l: "Hrs" },
              { v: minutes, l: "Min" },
              { v: seconds, l: "Sec" },
            ].map(({ v, l }) => (
              <div
                key={l}
                className="flex w-16 flex-col items-center rounded-xl border border-cream/15 bg-cream/5 py-2.5 sm:w-20"
              >
                <span className="font-display text-2xl tabular-nums text-cream sm:text-3xl">
                  {String(v).padStart(2, "0")}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-cream/40">
                  {l}
                </span>
              </div>
            ))
          )}
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          {!ready ? null : !user ? (
            <Button href="/auth" variant="brick" size="lg">
              Sign in to claim special pricing
            </Button>
          ) : interested ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-6 py-3 text-sm font-extrabold uppercase tracking-wide text-emerald-300">
              <Zap className="h-4 w-4" />
              {rank === null
                ? "Locked in."
                : rank <= EARLY_ACCESS_CAP
                  ? `You're #${rank} in line. Special price + a 20h head start, yours.`
                  : `You're #${rank} in line. Special-price spots are gone, sorry.`}
            </span>
          ) : (
            <Button
              variant="brick"
              size="lg"
              onClick={markInterested}
              disabled={submitting}
              className="shadow-lg shadow-amber-400/20"
            >
              {submitting ? "Locking you in…" : "I'm interested, lock my price"}
            </Button>
          )}
        </div>

        <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-cream/40">
          {count === null
            ? "Loading interest…"
            : `${count} runner${count === 1 ? "" : "s"} already curious`}
        </p>
      </div>
      </div>
    </div>
  );
}
