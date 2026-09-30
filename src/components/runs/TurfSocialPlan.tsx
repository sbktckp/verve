import { Clapperboard, Flag, Footprints, Trophy, Users } from "lucide-react";
import type { Run } from "@/lib/types";
import { PERK_MOVIE, hasMoviePerk } from "@/lib/perks";

const STEPS = [
  { icon: Users, time: "3:30 PM", title: "Gather", body: "Campus 25, A Block Cafeteria" },
  { icon: Footprints, time: "4:00 PM", title: "Flag-off", body: "3 km run to AV Sports Arena" },
  { icon: Trophy, time: "After the run", title: "The main event", body: "Football, pickleball and cricket" },
  { icon: Flag, time: "6:30 PM", title: "Wrap", body: "Leaderboard, winners, photos" },
];

// Richer "About this run" for runs with a set game plan. Renders nothing
// for other runs.
export default function TurfSocialPlan({ run }: { run: Run }) {
  if (!hasMoviePerk(run.id)) return null;

  return (
    <div className="mt-5">
      <div className="flex flex-wrap gap-2">
        {["Run first", "Football", "Pickleball", "Cricket"].map((t) => (
          <span
            key={t}
            className="rounded-full bg-brick px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-cream"
          >
            {t}
          </span>
        ))}
      </div>

      <div className="mt-5 flex gap-3 rounded-2xl border-2 border-amber-400 bg-amber-100 p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-amber-300">
          <Clapperboard className="h-5 w-5" />
        </span>
        <div>
          <p className="font-display text-xl leading-tight tracking-wide text-ink">
            Finish first, watch free
          </p>
          <p className="mt-1 text-sm text-ink/80">
            The first 2 runners to complete the run each get 2 free tickets to{" "}
            <span className="font-bold">{PERK_MOVIE}</span>. That&apos;s 4 seats
            for the runners who cross the line first.
          </p>
        </div>
      </div>

      <ol className="mt-6 space-y-0">
        {STEPS.map((s, i) => (
          <li key={s.title} className="relative flex gap-3 pb-5 last:pb-0">
            {i < STEPS.length - 1 && (
              <span className="absolute left-[19px] top-10 h-[calc(100%-2.5rem)] border-l-2 border-dashed border-brick/30" />
            )}
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brick text-cream">
              <s.icon className="h-5 w-5" />
            </span>
            <div className="pt-0.5">
              <p className="text-[11px] font-bold uppercase tracking-widest text-brick">
                {s.time}
              </p>
              <p className="font-display text-xl leading-tight tracking-wide text-ink">
                {s.title}
              </p>
              <p className="text-sm text-ink/70">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
