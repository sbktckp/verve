"use client";

import { useCallback, useEffect, useState } from "react";
import { Camera, CheckCircle2, Clock, X, XCircle } from "lucide-react";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import { confettiFrom } from "@/lib/confetti";
import { createClient } from "@/lib/supabase/client";
import { encodeRunNote, formatTimeDigits, parseRunNote } from "@/lib/runLog";
import { parseDuration } from "@/lib/stats";

type Submission = {
  id: string;
  status: "pending" | "verified" | "rejected";
  createdAt: string;
  note: string | null;
};
type Pick = { file: File; url: string };

const MAX_FILES = 5;
const DISTANCES = ["3", "5", "10", "21.1"];

// Local calendar date, not UTC: a late-night run in India is still "today".
function localDate(daysAgo: number) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Phone screenshots are several MB; shrink them so uploads are quick on mobile
// data. Anything the browser can't decode is sent as it is.
async function shrink(file: File): Promise<Blob> {
  try {
    const img = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const out = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return out && out.size < file.size ? out : file;
  } catch {
    return file;
  }
}

const chip = (on: boolean) =>
  `min-h-10 rounded-full px-4 text-sm font-bold ${on ? "bg-brick text-cream" : "bg-ink/5 text-ink"}`;

export default function LogRunCard({
  userId,
  userEmail,
}: {
  userId: string;
  userEmail: string;
}) {
  const [picks, setPicks] = useState<Pick[]>([]);
  const [km, setKm] = useState("");
  const [time, setTime] = useState("");
  const [date, setDate] = useState("");
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(0);
  const [history, setHistory] = useState<Submission[]>([]);
  const [showAll, setShowAll] = useState(false);

  const loadHistory = useCallback(async () => {
    const { data } = await createClient()
      .from("progress_submissions")
      .select("id, status, created_at, note")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    setHistory(
      (data ?? []).map((r) => ({ id: r.id, status: r.status, createdAt: r.created_at, note: r.note }))
    );
  }, [userId]);

  useEffect(() => {
    // setState runs after a network round trip, not during this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadHistory();
  }, [loadHistory]);

  const add = useCallback((files: Iterable<File>) => {
    const images = [...files].filter((f) => f.type.startsWith("image/"));
    if (images.length === 0) return;
    setSent(0);
    setError(null);
    setPicks((now) =>
      [...now, ...images.map((file) => ({ file, url: URL.createObjectURL(file) }))].slice(0, MAX_FILES)
    );
  }, []);

  // On a laptop, a copied screenshot can simply be pasted.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => add(e.clipboardData?.files ?? []);
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [add]);

  // The numbers describe one run, so they are only asked for with one picture.
  const single = picks.length === 1;

  async function submit(button: HTMLElement | null) {
    setSubmitting(true);
    setError(null);
    const supabase = createClient();
    const note = single
      ? encodeRunNote({ km, time: parseDuration(time) ? time : "", date, text })
      : null;

    let done = 0;
    for (const { file } of picks) {
      const blob = await shrink(file);
      const ext = blob === file ? (file.name.split(".").pop() ?? "jpg").replace(/\W/g, "") : "jpg";
      const path = `${userId}/${Date.now()}-${done}.${ext}`;
      const upload = await supabase.storage
        .from("progress-screenshots")
        .upload(path, blob, { contentType: blob.type || file.type });
      const failed =
        upload.error ??
        (
          await supabase
            .from("progress_submissions")
            .insert({ user_id: userId, user_email: userEmail, image_path: path, note })
        ).error;
      if (failed) {
        setError("That one didn't upload. Check your connection and tap send again.");
        break;
      }
      done += 1;
    }

    setSubmitting(false);
    setPicks((now) => now.slice(done));
    if (done === 0) return;
    if (done === picks.length) {
      setKm("");
      setTime("");
      setDate("");
      setText("");
      setSent(done);
      confettiFrom(button, { count: 60, spread: 200 });
    }
    loadHistory();
  }

  const shown = showAll ? history : history.slice(0, 3);

  return (
    <section id="log" className="rounded-3xl border-2 border-brick/25 bg-white p-4 shadow-sm sm:p-6">
      <h2 className="font-display text-3xl tracking-wide text-ink">Log a run</h2>
      <p className="mt-1 text-sm text-ink/60">
        One screenshot from Strava or any running app. That&apos;s it.
      </p>

      {sent > 0 && picks.length === 0 && (
        <p role="status" className="mt-4 rounded-2xl bg-pine/10 p-3 text-center text-sm font-bold text-pine">
          Sent! 🎉 {sent === 1 ? "Your run counts" : `Your ${sent} runs count`} as soon as we check{" "}
          {sent === 1 ? "it" : "them"}.
        </p>
      )}

      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          add(e.dataTransfer.files);
        }}
        className={`mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-2xl font-bold focus-within:outline-2 focus-within:outline-brick ${
          picks.length === 0
            ? "min-h-32 flex-col bg-brick text-cream"
            : "min-h-11 border border-dashed border-ink/20 text-sm text-ink/70"
        }`}
      >
        <Camera className={picks.length === 0 ? "h-8 w-8" : "h-4 w-4"} />
        {picks.length === 0 ? "Add screenshot" : "Add another run"}
        {picks.length === 0 && (
          <span className="text-xs font-medium text-cream/75">Up to {MAX_FILES} runs at once</span>
        )}
        <input
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={(e) => {
            add(e.target.files ?? []);
            e.target.value = "";
          }}
        />
      </label>

      {picks.length > 0 && (
        <>
          <ul className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {picks.map((p) => (
              <li key={p.url} className="relative shrink-0">
                {/* A local preview of a file not yet uploaded. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt="Selected screenshot" className="h-28 w-20 rounded-xl object-cover" />
                <button
                  type="button"
                  aria-label="Remove screenshot"
                  onClick={() => setPicks((now) => now.filter((x) => x !== p))}
                  className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-ink/80 text-cream"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>

          {single && (
            <div className="mt-4 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-ink/45">
                Optional, gets you approved faster
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {DISTANCES.map((d) => (
                  <button key={d} type="button" aria-pressed={km === d} onClick={() => setKm(km === d ? "" : d)} className={chip(km === d)}>
                    {d} km
                  </button>
                ))}
                <input
                  aria-label="Other distance in km"
                  inputMode="decimal"
                  placeholder="Other km"
                  value={DISTANCES.includes(km) ? "" : km}
                  onChange={(e) => {
                    const v = e.target.value.replace(",", ".");
                    if (/^\d{0,3}(\.\d{0,2})?$/.test(v)) setKm(v);
                  }}
                  className="min-h-10 w-28 rounded-full border border-ink/10 px-4 text-base text-ink"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {["Today", "Yesterday"].map((label, i) => (
                  <button key={label} type="button" aria-pressed={date === localDate(i)} onClick={() => setDate(date === localDate(i) ? "" : localDate(i))} className={chip(date === localDate(i))}>
                    {label}
                  </button>
                ))}
                <input
                  type="date"
                  aria-label="Date of the run"
                  max={localDate(0)}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="min-h-10 rounded-full border border-ink/10 px-4 text-base text-ink"
                />
              </div>
              <input
                aria-label="Time taken"
                inputMode="numeric"
                placeholder="Time, e.g. type 2728 for 27:28"
                value={time}
                onChange={(e) => setTime(formatTimeDigits(e.target.value))}
                className="min-h-11 w-full rounded-xl border border-ink/10 px-3 text-base text-ink"
              />
              <input
                aria-label="Note"
                placeholder="Anything to add?"
                maxLength={200}
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-ink/10 px-3 text-base text-ink"
              />
            </div>
          )}

          <Button
            onClick={(e: React.MouseEvent<HTMLElement>) => submit(e.currentTarget)}
            variant="brick"
            size="lg"
            className="mt-4 w-full"
            disabled={submitting}
          >
            {submitting ? <Spinner className="h-4 w-4" /> : picks.length === 1 ? "Send my run 🏃" : `Send ${picks.length} runs 🏃`}
          </Button>
        </>
      )}

      {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-600">{error}</p>}

      {history.length > 0 && (
        <ul className="mt-5 space-y-2">
          {shown.map((s) => {
            const c = parseRunNote(s.note);
            const facts = [c.km && `${c.km} km`, c.time].filter(Boolean).join(" in ");
            return (
              <li key={s.id} className="flex items-center gap-2 rounded-xl bg-ink/5 px-3 py-2 text-sm text-ink">
                {s.status === "verified" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : s.status === "rejected" ? (
                  <XCircle className="h-4 w-4 shrink-0 text-red-500" />
                ) : (
                  <Clock className="h-4 w-4 shrink-0 text-amber-500" />
                )}
                <span className="min-w-0 flex-1 truncate">{facts || c.text || "Screenshot"}</span>
                <span className="shrink-0 text-xs text-ink/45">
                  {s.status === "pending" ? "checking" : s.status} ·{" "}
                  {new Date(c.date || s.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {history.length > 3 && (
        <button type="button" onClick={() => setShowAll(!showAll)} className="mt-2 min-h-10 w-full text-sm font-semibold text-brick">
          {showAll ? "Show less" : `Show all ${history.length}`}
        </button>
      )}
    </section>
  );
}
