import { isPoster } from "@/lib/posters";
import { Shirt } from "lucide-react";
import type { Run } from "@/lib/types";

// Shown on the Mental Health Awareness Run page: the full landscape poster
// (the slim hero crops it) plus the dress code for World Mental Health Day.
const RUN_ID = "mental-health-awareness-run";

export function hasCollabPoster(run: Run) {
  return run.id === RUN_ID && isPoster(run.image);
}

export default function CollabPoster({ run }: { run: Run }) {
  if (!hasCollabPoster(run)) return null;

  return (
    <div className="mt-6 space-y-3">
      <div className="overflow-hidden rounded-2xl border border-ink/10 shadow-md">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={run.image}
          alt={`${run.title}, Verve Run Club in collaboration with ${run.collaborator ?? "NSS SoEE Parivartan"}`}
          className="aspect-[2/1] w-full object-cover"
        />
      </div>
      <div className="flex items-center gap-3 rounded-2xl bg-ink px-4 py-3.5 text-cream">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream/10 text-amber-300">
          <Shirt className="h-5 w-5" />
        </span>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
            Dress code: black
          </p>
          <p className="text-sm text-cream/80">
            Wear black to stand in unity for World Mental Health Day.
          </p>
        </div>
      </div>
    </div>
  );
}
