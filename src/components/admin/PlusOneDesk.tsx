"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, UserPlus, Users, X } from "lucide-react";

export type SoloRunner = {
  userId: string;
  name: string;
  email: string | null;
  bib: string;
  joinedAt: string;
};

export type Duo = {
  holderId: string;
  holderName: string;
  holderEmail: string | null;
  partnerName: string;
  partnerEmail: string | null;
  canRemove: boolean;
};

function WaitingCard({ runId, solo }: { runId: string; solo: SoloRunner }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function assign(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/admin/runs/${runId}/plus-one`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "assign",
        holderId: solo.userId,
        partnerEmail: email,
      }),
    }).catch(() => null);
    const json = res ? await res.json().catch(() => ({})) : {};
    setBusy(false);
    if (!res?.ok) {
      setError(json.error ?? "Something went wrong, try again.");
      return;
    }
    router.refresh();
  }

  return (
    <li className="rounded-xl border border-ink/10 bg-white p-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{solo.name}</p>
          <p className="truncate text-xs text-ink/55">
            {solo.email ?? "no email"} · Bib {solo.bib}
          </p>
        </div>
        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-xs font-semibold text-cream"
          >
            <UserPlus className="h-3.5 w-3.5" /> Assign plus-one
          </button>
        )}
      </div>
      {open && (
        <form onSubmit={assign} className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="email"
            required
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Plus-one's Verve account email"
            className="min-w-0 flex-1 rounded-full border border-ink/15 bg-cream px-4 py-2 text-sm text-ink outline-none focus:border-ink/40"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy || !email}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-cream disabled:opacity-50 sm:flex-none"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              Pair them
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setError(null);
              }}
              aria-label="Cancel"
              className="rounded-full border border-ink/15 px-3 text-ink/60"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}
      {error && <p className="mt-2 text-xs font-medium text-brick">{error}</p>}
    </li>
  );
}

function DuoRow({ runId, duo }: { runId: string; duo: Duo }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    if (busy) return;
    if (!window.confirm(`Take ${duo.partnerName} off ${duo.holderName}'s ticket?`)) return;
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/admin/runs/${runId}/plus-one`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "unassign", holderId: duo.holderId }),
    }).catch(() => null);
    const json = res ? await res.json().catch(() => ({})) : {};
    setBusy(false);
    if (!res?.ok) {
      setError(json.error ?? "Something went wrong, try again.");
      return;
    }
    router.refresh();
  }

  return (
    <li className="rounded-xl border border-ink/10 bg-white p-3">
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 truncate text-sm text-ink">
          <span className="font-semibold">{duo.holderName}</span>
          <span className="text-ink/40"> + </span>
          <span className="font-semibold">{duo.partnerName}</span>
        </p>
        {duo.canRemove && (
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            className="shrink-0 text-xs font-semibold text-ink/50 underline-offset-2 hover:text-brick hover:underline disabled:opacity-50"
          >
            {busy ? "Removing..." : "Remove plus-one"}
          </button>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-brick">{error}</p>}
    </li>
  );
}

export default function PlusOneDesk({
  runId,
  waiting,
  duos,
}: {
  runId: string;
  waiting: SoloRunner[];
  duos: Duo[];
}) {
  return (
    <section className="mt-8 rounded-2xl border border-ink/10 bg-sand/40 p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <Users className="h-4 w-4 text-brick" />
        <h2 className="text-sm font-bold uppercase tracking-widest text-ink">
          Plus-one desk
        </h2>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-center">
        <div className="rounded-xl bg-white px-3 py-2.5">
          <p className="font-display text-2xl text-ink">{waiting.length}</p>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink/50">
            Waiting for a plus-one
          </p>
        </div>
        <div className="rounded-xl bg-white px-3 py-2.5">
          <p className="font-display text-2xl text-ink">{duos.length}</p>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink/50">
            Duos paired
          </p>
        </div>
      </div>

      <h3 className="mt-5 text-xs font-bold uppercase tracking-widest text-ink/50">
        Waiting for a plus-one
      </h3>
      {waiting.length === 0 ? (
        <p className="mt-2 text-sm text-ink/55">
          Nobody is waiting. Solo runners who register will show up here.
        </p>
      ) : (
        <ul className="mt-2 space-y-2">
          {waiting.map((s) => (
            <WaitingCard key={s.userId} runId={runId} solo={s} />
          ))}
        </ul>
      )}
      <p className="mt-2 text-xs text-ink/45">
        The plus-one needs a Verve account and no ticket for this run yet. They
        get their own ticket and bib, and pay nothing.
      </p>

      {duos.length > 0 && (
        <>
          <h3 className="mt-5 text-xs font-bold uppercase tracking-widest text-ink/50">
            Paired duos
          </h3>
          <ul className="mt-2 space-y-2">
            {duos.map((d) => (
              <DuoRow key={d.holderId} runId={runId} duo={d} />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
