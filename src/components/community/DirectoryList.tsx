import type { DirectoryEntry } from "@/lib/types";

function formatTime(totalSec: number) {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return h > 0
    ? `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
    : `${m}:${s.toString().padStart(2, "0")}`;
}

function formatPace(totalSec: number, distanceKm: number) {
  const perKm = totalSec / distanceKm;
  const min = Math.floor(perKm / 60);
  const sec = Math.round(perKm % 60);
  return sec === 60
    ? `${min + 1}:00`
    : `${min}:${sec.toString().padStart(2, "0")}`;
}

function Person({
  entry,
  right,
}: {
  entry: DirectoryEntry;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white/60 p-3.5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink/10 text-sm font-semibold text-ink">
        {entry.initials}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">{entry.name}</p>
      </div>
      {right}
    </div>
  );
}

function RunGroup({
  title,
  entries,
}: {
  title: string;
  entries: DirectoryEntry[];
}) {
  const ran = entries
    .filter((e) => e.elapsedSeconds !== null)
    .sort(
      (a, b) =>
        (a.elapsedSeconds as number) / a.distanceKm -
        (b.elapsedSeconds as number) / b.distanceKm
    );
  const turfOnly = entries
    .filter((e) => e.elapsedSeconds === null)
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <section>
      <h3 className="font-display text-2xl tracking-wide text-ink">{title}</h3>

      <p className="mb-3 mt-4 text-xs font-bold uppercase tracking-widest text-brick">
        Ran ({ran.length})
      </p>
      <div className="space-y-2">
        {ran.map((e, i) => (
          <Person
            key={e.id}
            entry={e}
            right={
              <div className="shrink-0 text-right">
                <p className="font-display text-lg text-ink">
                  <span className="mr-2 text-sm text-brick">#{i + 1}</span>
                  {formatTime(e.elapsedSeconds as number)}
                </p>
                <p className="text-xs text-ink/45">
                  {formatPace(e.elapsedSeconds as number, e.distanceKm)}/km
                </p>
              </div>
            }
          />
        ))}
        {ran.length === 0 && (
          <p className="text-sm text-ink/50">No finishers yet.</p>
        )}
      </div>

      <p className="mb-3 mt-6 text-xs font-bold uppercase tracking-widest text-ink/50">
        Came to the turf, didn&apos;t run ({turfOnly.length})
      </p>
      <div className="space-y-2">
        {turfOnly.map((e) => (
          <Person key={e.id} entry={e} />
        ))}
        {turfOnly.length === 0 && (
          <p className="text-sm text-ink/50">Nobody yet.</p>
        )}
      </div>
    </section>
  );
}

export default function DirectoryList({
  entries,
}: {
  entries: DirectoryEntry[];
}) {
  if (entries.length === 0) {
    return (
      <p className="text-center text-sm text-ink/50">
        Nobody has checked in yet. Once a run happens, everyone who showed up
        will be listed here.
      </p>
    );
  }

  const byRun = new Map<string, DirectoryEntry[]>();
  for (const e of entries) {
    byRun.set(e.runTitle, [...(byRun.get(e.runTitle) ?? []), e]);
  }

  return (
    <div className="space-y-10">
      {[...byRun].map(([title, group]) => (
        <RunGroup key={title} title={title} entries={group} />
      ))}
    </div>
  );
}
