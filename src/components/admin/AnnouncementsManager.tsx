"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pin, Trash2 } from "lucide-react";
import { btnPrimary, Badge, Card } from "./ui";

export type AnnouncementItem = { id: string; title: string; body: string; pinned: boolean; createdAt: string };

const input =
  "mt-1.5 w-full rounded-lg border border-ink/15 bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-ink/50";

export default function AnnouncementsManager({ items }: { items: AnnouncementItem[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [pinned, setPinned] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function call(method: string, payload: object) {
    const res = await fetch("/api/admin/announcements", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => null);
    const json = res ? await res.json().catch(() => ({})) : {};
    return { ok: !!res?.ok, error: json.error as string | undefined };
  }

  async function post(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await call("POST", { title, body, pinned });
    setBusy(false);
    if (!r.ok) return setError(r.error ?? "Couldn't post it.");
    setTitle("");
    setBody("");
    setPinned(false);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <Card className="p-5 sm:p-6">
        <h2 className="text-base font-bold text-ink">New announcement</h2>
        <form onSubmit={post} className="mt-4 space-y-4">
          <div>
            <label className="text-xs font-semibold text-ink/70">Title</label>
            <input className={input} value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold text-ink/70">Message</label>
            <textarea className={`${input} min-h-28`} value={body} onChange={(e) => setBody(e.target.value)} />
          </div>
          <label className="flex items-center gap-2 text-sm text-ink/70">
            <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} /> Pin to the top
          </label>
          {error && <p className="text-sm font-medium text-brick">{error}</p>}
          <button type="submit" disabled={busy} className={btnPrimary}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} Post to the community
          </button>
        </form>
      </Card>

      <Card className="divide-y divide-ink/10">
        {items.length === 0 && <p className="p-5 text-sm text-ink/55">Nothing posted yet.</p>}
        {items.map((a) => (
          <div key={a.id} className="flex items-start justify-between gap-4 p-4 sm:p-5">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-ink">{a.title}</p>
                {a.pinned && <Badge tone="amber">Pinned</Badge>}
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-ink/60">{a.body}</p>
              <p className="mt-1 text-xs text-ink/40">{new Date(a.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
            </div>
            <div className="flex shrink-0 gap-1">
              <button
                aria-label={a.pinned ? "Unpin" : "Pin"}
                className="rounded-lg p-2 text-ink/50 hover:bg-ink/5 hover:text-ink"
                onClick={async () => {
                  await call("PATCH", { id: a.id, pinned: !a.pinned });
                  router.refresh();
                }}
              >
                <Pin className="h-4 w-4" />
              </button>
              <button
                aria-label="Delete"
                className="rounded-lg p-2 text-ink/50 hover:bg-brick/10 hover:text-brick"
                onClick={async () => {
                  if (!window.confirm("Delete this announcement?")) return;
                  await call("DELETE", { id: a.id });
                  router.refresh();
                }}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
