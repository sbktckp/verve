"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Plus, Trash2 } from "lucide-react";
import { isPoster } from "@/lib/posters";
import { btnPrimary, btnSecondary, Card } from "./ui";

export type RunForm = {
  id?: string;
  title: string;
  description: string;
  date: string;
  dateTba: boolean;
  time: string;
  startsAt: string; // datetime-local
  registrationOpensAt: string; // datetime-local
  location: string;
  startLabel: string;
  startLat: string;
  startLng: string;
  endLabel: string;
  endLat: string;
  endLng: string;
  distanceKm: string;
  pace: string;
  feeInr: string;
  originalFeeInr: string;
  priceTiers: { upTo: string; fee: string; hidden: boolean }[];
  spotsTotal: string;
  uncapped: boolean;
  pairOnly: boolean;
  requiresDetails: boolean;
  image: string;
  collaborator: string;
  moreInfoUrl: string;
  visibleToEmail: string;
};

export const EMPTY_RUN: RunForm = {
  title: "",
  description: "",
  date: "",
  dateTba: false,
  time: "6:00 AM",
  startsAt: "",
  registrationOpensAt: "",
  location: "",
  startLabel: "",
  startLat: "",
  startLng: "",
  endLabel: "",
  endLat: "",
  endLng: "",
  distanceKm: "5",
  pace: "All paces",
  feeInr: "0",
  originalFeeInr: "",
  priceTiers: [],
  spotsTotal: "100",
  uncapped: false,
  pairOnly: false,
  requiresDetails: false,
  image: "sunrise",
  collaborator: "",
  moreInfoUrl: "",
  visibleToEmail: "",
};

const THEMES = ["sunrise", "ocean", "forest", "dusk", "ember"];

const label = "block text-xs font-semibold text-ink/70";
const input =
  "mt-1.5 w-full rounded-lg border border-ink/15 bg-white px-3 py-2.5 text-sm text-ink outline-none transition-colors focus:border-ink/50";
const hint = "mt-1 text-xs text-ink/45";

function Section({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-base font-bold text-ink">{title}</h2>
      {desc && <p className="mt-0.5 text-sm text-ink/55">{desc}</p>}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">{children}</div>
    </Card>
  );
}

function Toggle({
  checked,
  onChange,
  title,
  desc,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  title: string;
  desc: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink/10 p-3.5 sm:col-span-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 accent-[var(--color-brick)]"
      />
      <span>
        <span className="block text-sm font-semibold text-ink">{title}</span>
        <span className="block text-xs text-ink/55">{desc}</span>
      </span>
    </label>
  );
}

export default function RunEditor({ initial, isNew }: { initial: RunForm; isNew: boolean }) {
  const router = useRouter();
  const [f, setF] = useState<RunForm>(initial);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof RunForm>(k: K, v: RunForm[K]) => setF((p) => ({ ...p, [k]: v }));

  const payload = () => ({
    ...f,
    distanceKm: Number(f.distanceKm),
    feeInr: Number(f.feeInr),
    originalFeeInr: f.originalFeeInr === "" ? null : Number(f.originalFeeInr),
    spotsTotal: f.uncapped ? 1000 : Number(f.spotsTotal),
    priceTiers: f.priceTiers.map((t) => ({ upTo: Number(t.upTo), fee: Number(t.fee), hidden: t.hidden })),
    startsAt: f.startsAt ? new Date(f.startsAt).toISOString() : null,
    registrationOpensAt: f.registrationOpensAt ? new Date(f.registrationOpensAt).toISOString() : null,
  });

  async function save() {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    const res = await fetch(isNew ? "/api/admin/runs" : `/api/admin/runs/${f.id}`, {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload()),
    }).catch(() => null);
    const json = res ? await res.json().catch(() => ({})) : {};
    setBusy(false);
    if (!res?.ok) {
      setMsg({ ok: false, text: json.error ?? "Couldn't save, try again." });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (isNew) {
      router.push(`/admin/runs/${json.id}/edit`);
      return;
    }
    setMsg({ ok: true, text: "Saved. The live site is updated." });
    router.refresh();
  }

  async function upload(file: File) {
    setUploading(true);
    setMsg(null);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(`/api/admin/runs/${f.id ?? "new"}/poster`, { method: "POST", body: fd }).catch(() => null);
    const json = res ? await res.json().catch(() => ({})) : {};
    setUploading(false);
    if (!res?.ok) {
      setMsg({ ok: false, text: json.error ?? "Upload failed." });
      return;
    }
    set("image", json.url);
  }

  async function remove() {
    if (!window.confirm(`Delete "${f.title}" for good? This can't be undone.`)) return;
    const res = await fetch(`/api/admin/runs/${f.id}`, { method: "DELETE" }).catch(() => null);
    const json = res ? await res.json().catch(() => ({})) : {};
    if (!res?.ok) {
      setMsg({ ok: false, text: json.error ?? "Couldn't delete." });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    router.push("/admin/runs");
  }

  const poster = isPoster(f.image);

  return (
    <div className="space-y-5">
      {msg && (
        <div
          role="status"
          className={`rounded-xl px-4 py-3 text-sm font-medium ${
            msg.ok ? "bg-emerald-100 text-emerald-800" : "bg-brick/10 text-brick"
          }`}
        >
          {msg.text}
        </div>
      )}

      <Section title="Basics" desc="What people see first.">
        <div className="sm:col-span-2">
          <label className={label}>Run name</label>
          <input className={input} value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="Sunday Social 5K" />
        </div>
        <div className="sm:col-span-2">
          <label className={label}>Description</label>
          <textarea
            className={`${input} min-h-32`}
            value={f.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="What to expect, who it's for, what's included."
          />
        </div>
        <div>
          <label className={label}>Distance (km)</label>
          <input className={input} inputMode="decimal" value={f.distanceKm} onChange={(e) => set("distanceKm", e.target.value)} />
        </div>
        <div>
          <label className={label}>Pace</label>
          <input className={input} value={f.pace} onChange={(e) => set("pace", e.target.value)} placeholder="All paces" />
        </div>
        <div>
          <label className={label}>In collaboration with (optional)</label>
          <input className={input} value={f.collaborator} onChange={(e) => set("collaborator", e.target.value)} />
        </div>
        <div>
          <label className={label}>More info link (optional)</label>
          <input className={input} value={f.moreInfoUrl} onChange={(e) => set("moreInfoUrl", e.target.value)} placeholder="https://" />
        </div>
      </Section>

      <Section title="Poster" desc="Shown on the run page, run cards and link previews.">
        <div className="sm:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex h-44 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-ink/20 bg-ink/5 sm:w-40">
              {poster ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={f.image} alt="Poster preview" className="h-full w-full object-cover" />
              ) : (
                <span className="px-3 text-center text-xs text-ink/45">No poster, a themed gradient is used</span>
              )}
            </div>
            <div className="flex-1 space-y-3">
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
              />
              <div className="flex flex-wrap gap-2">
                <button type="button" className={btnSecondary} onClick={() => fileRef.current?.click()} disabled={uploading}>
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                  {poster ? "Replace poster" : "Upload poster"}
                </button>
                {poster && (
                  <button type="button" className={btnSecondary} onClick={() => set("image", "sunrise")}>
                    Remove
                  </button>
                )}
              </div>
              <p className={hint}>JPG, PNG or WebP, up to 4 MB. Portrait posters work best.</p>
              {!poster && (
                <div>
                  <label className={label}>Fallback theme</label>
                  <select className={input} value={f.image} onChange={(e) => set("image", e.target.value)}>
                    {THEMES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>
      </Section>

      <Section title="Date and time">
        <div>
          <label className={label}>Date</label>
          <input type="date" className={input} value={f.date} onChange={(e) => set("date", e.target.value)} disabled={f.dateTba} />
        </div>
        <div>
          <label className={label}>Time shown on the page</label>
          <input className={input} value={f.time} onChange={(e) => set("time", e.target.value)} placeholder="6:00 AM" />
        </div>
        <Toggle
          checked={f.dateTba}
          onChange={(v) => set("dateTba", v)}
          title="Date to be announced"
          desc="Hides the date everywhere until you set it."
        />
        <div>
          <label className={label}>Flag-off (exact start)</label>
          <input type="datetime-local" className={input} value={f.startsAt} onChange={(e) => set("startsAt", e.target.value)} />
          <p className={hint}>Optional. Drives the countdown; registration closes 2 hours after.</p>
        </div>
        <div>
          <label className={label}>Registration opens</label>
          <input
            type="datetime-local"
            className={input}
            value={f.registrationOpensAt}
            onChange={(e) => set("registrationOpensAt", e.target.value)}
          />
          <p className={hint}>Leave empty to open straight away.</p>
        </div>
      </Section>

      <Section title="Location">
        <div className="sm:col-span-2">
          <label className={label}>Venue</label>
          <input className={input} value={f.location} onChange={(e) => set("location", e.target.value)} placeholder="Campus 25, KIIT" />
        </div>
        <div>
          <label className={label}>Start point name</label>
          <input className={input} value={f.startLabel} onChange={(e) => set("startLabel", e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={label}>Latitude</label>
            <input className={input} value={f.startLat} onChange={(e) => set("startLat", e.target.value)} />
          </div>
          <div>
            <label className={label}>Longitude</label>
            <input className={input} value={f.startLng} onChange={(e) => set("startLng", e.target.value)} />
          </div>
        </div>
        <div>
          <label className={label}>Finish point name (if different)</label>
          <input className={input} value={f.endLabel} onChange={(e) => set("endLabel", e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={label}>Latitude</label>
            <input className={input} value={f.endLat} onChange={(e) => set("endLat", e.target.value)} />
          </div>
          <div>
            <label className={label}>Longitude</label>
            <input className={input} value={f.endLng} onChange={(e) => set("endLng", e.target.value)} />
          </div>
        </div>
      </Section>

      <Section title="Tickets and pricing">
        <div>
          <label className={label}>Ticket price (₹)</label>
          <input className={input} inputMode="numeric" value={f.feeInr} onChange={(e) => set("feeInr", e.target.value)} />
          <p className={hint}>0 makes the run free. Used when there are no price steps below.</p>
        </div>
        <div>
          <label className={label}>Struck-through old price (₹, optional)</label>
          <input className={input} inputMode="numeric" value={f.originalFeeInr} onChange={(e) => set("originalFeeInr", e.target.value)} />
        </div>
        <div>
          <label className={label}>Capacity (seats)</label>
          <input
            className={input}
            inputMode="numeric"
            value={f.uncapped ? "" : f.spotsTotal}
            disabled={f.uncapped}
            onChange={(e) => set("spotsTotal", e.target.value)}
          />
          <p className={hint}>A duo ticket uses 2 seats, so 80 seats = 40 duo tickets.</p>
        </div>
        <Toggle
          checked={f.uncapped}
          onChange={(v) => set("uncapped", v)}
          title="No seat limit"
          desc="Never shows a seat count."
        />
        <div className="sm:col-span-2">
          <div className="flex items-center justify-between">
            <label className={label}>Price steps (early bird, then higher)</label>
            <button
              type="button"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brick"
              onClick={() => set("priceTiers", [...f.priceTiers, { upTo: "", fee: "", hidden: false }])}
            >
              <Plus className="h-3.5 w-3.5" /> Add step
            </button>
          </div>
          {f.priceTiers.length === 0 ? (
            <p className={hint}>No steps: everyone pays the ticket price above.</p>
          ) : (
            <div className="mt-2 space-y-2">
              {f.priceTiers.map((t, i) => (
                <div key={i} className="flex flex-wrap items-center gap-2 rounded-xl border border-ink/10 p-2.5">
                  <span className="text-xs text-ink/50">Until</span>
                  <input
                    className="w-20 rounded-lg border border-ink/15 px-2.5 py-2 text-sm"
                    inputMode="numeric"
                    placeholder="50"
                    value={t.upTo}
                    onChange={(e) =>
                      set("priceTiers", f.priceTiers.map((x, j) => (j === i ? { ...x, upTo: e.target.value } : x)))
                    }
                  />
                  <span className="text-xs text-ink/50">seats sold, price ₹</span>
                  <input
                    className="w-20 rounded-lg border border-ink/15 px-2.5 py-2 text-sm"
                    inputMode="numeric"
                    placeholder="199"
                    value={t.fee}
                    onChange={(e) =>
                      set("priceTiers", f.priceTiers.map((x, j) => (j === i ? { ...x, fee: e.target.value } : x)))
                    }
                  />
                  <label className="ml-auto flex items-center gap-1.5 text-xs text-ink/60">
                    <input
                      type="checkbox"
                      checked={t.hidden}
                      onChange={(e) =>
                        set("priceTiers", f.priceTiers.map((x, j) => (j === i ? { ...x, hidden: e.target.checked } : x)))
                      }
                    />
                    Keep price hidden
                  </label>
                  <button
                    type="button"
                    aria-label="Remove step"
                    className="text-ink/40 hover:text-brick"
                    onClick={() => set("priceTiers", f.priceTiers.filter((_, j) => j !== i))}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <p className={hint}>
                Seat counts are cumulative: &quot;until 50 at ₹199, until 80 at ₹249&quot; means seats 1 to 50 cost ₹199, 51 to
                80 cost ₹249.
              </p>
            </div>
          )}
        </div>
        <Toggle
          checked={f.pairOnly}
          onChange={(v) => set("pairOnly", v)}
          title="Duo tickets"
          desc="One payment covers a runner plus a plus-one. Solo sign-ups can have a plus-one assigned later."
        />
        <Toggle
          checked={f.requiresDetails}
          onChange={(v) => set("requiresDetails", v)}
          title="Ask for runner details"
          desc="Collects name, roll number, phone and hostel at registration."
        />
      </Section>

      <Section title="Visibility" desc="Test a run privately before the public sees it.">
        <div className="sm:col-span-2">
          <label className={label}>Only visible to these emails (optional)</label>
          <input
            className={input}
            value={f.visibleToEmail}
            onChange={(e) => set("visibleToEmail", e.target.value)}
            placeholder="name@example.com, other@example.com"
          />
          <p className={hint}>Comma-separated. Leave empty so everyone can see the run. Admins always can.</p>
        </div>
      </Section>

      <div className="sticky bottom-0 -mx-1 flex items-center justify-between gap-3 border-t border-ink/10 bg-cream/95 px-1 py-4 backdrop-blur">
        {!isNew ? (
          <button type="button" onClick={remove} className="text-sm font-semibold text-ink/50 hover:text-brick">
            Delete run
          </button>
        ) : (
          <span />
        )}
        <button type="button" onClick={save} disabled={busy} className={btnPrimary}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {isNew ? "Create run" : "Save changes"}
        </button>
      </div>
    </div>
  );
}
