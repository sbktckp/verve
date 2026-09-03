import { CheckCircle2 } from "lucide-react";
import Sunburst from "@/components/ui/Sunburst";
import type { Run } from "@/lib/types";
import { formatRunDateLong } from "@/lib/format";

export default function Ticket({
  run,
  bibNumber,
  runnerName = "Alex Runner",
}: {
  run: Run;
  bibNumber: string;
  runnerName?: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-ink text-cream shadow-xl">
      <div className="flex items-center justify-between gap-3 border-b border-dashed border-cream/25 p-5">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" /> Confirmed
          </p>
          <h3 className="mt-1 font-display text-2xl leading-none tracking-wide">
            {run.title}
          </h3>
        </div>
        <Sunburst spikes={12} className="h-10 w-10 shrink-0 text-brick" />
      </div>

      <div className="grid grid-cols-2 gap-4 p-5 text-sm">
        <Info label="Runner" value={runnerName} />
        <Info label="Bib No." value={bibNumber} />
        <Info label="Date" value={formatRunDateLong(run.date)} />
        <Info label="Time" value={run.time} />
        <Info label="Location" value={run.location} className="col-span-2" />
      </div>

      <div className="relative flex items-center justify-between border-t border-dashed border-cream/25 p-5">
        <div
          className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-cream"
          aria-hidden="true"
        />
        <div
          className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-cream"
          aria-hidden="true"
        />
        <p className="text-[11px] text-cream/50">
          Show this pass at check-in. No printout needed.
        </p>
        <QrPlaceholder bib={bibNumber} />
      </div>
    </div>
  );
}

function Info({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="text-[10px] font-semibold uppercase tracking-widest text-cream/45">
        {label}
      </p>
      <p className="mt-0.5 truncate font-medium">{value}</p>
    </div>
  );
}

function hashCell(bib: string, index: number): number {
  let h = index + 1;
  for (const ch of bib) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  h = (h * 2654435761) >>> 0;
  return h;
}

/** Deterministic pseudo-QR pattern derived from the bib number — visual only. */
function QrPlaceholder({ bib }: { bib: string }) {
  const cells = Array.from(
    { length: 49 },
    (_unused, index) => (hashCell(bib, index) >> 16) % 2 === 0
  );

  return (
    <div className="grid h-14 w-14 shrink-0 grid-cols-7 gap-[1px] rounded-md bg-cream p-1.5">
      {cells.map((filled, i) => (
        <div key={i} className={filled ? "bg-ink" : "bg-transparent"} />
      ))}
    </div>
  );
}
