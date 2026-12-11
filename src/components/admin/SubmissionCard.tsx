"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import { createClient } from "@/lib/supabase/client";
import { formatPace, paceSecPerKm, parseDuration } from "@/lib/stats";
import { parseRunNote } from "@/lib/runLog";

export type Submission = {
  id: string;
  user_id: string;
  user_email: string | null;
  image_path: string;
  note: string | null;
  status: "pending" | "verified" | "rejected";
  created_at: string;
};

const statusStyles: Record<Submission["status"], string> = {
  pending: "bg-amber-100 text-amber-700",
  verified: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-700",
};

export default function SubmissionCard({
  submission,
  imageUrl,
  onUpdated,
}: {
  submission: Submission;
  imageUrl?: string;
  onUpdated: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Start from what the runner typed; the reviewer checks it against the picture.
  const claim = parseRunNote(submission.note);
  const [form, setForm] = useState({
    name: "Verified Run",
    date: claim.date || new Date().toISOString().slice(0, 10),
    distanceKm: claim.km,
    duration: claim.time,
    elevationM: "0",
  });

  // Time is typed exactly as Strava shows it (27:28 or 1:02:03) and stored as
  // exact seconds / 60, so no decimal-minute conversion error is possible.
  const durationSec = parseDuration(form.duration);
  const distance = Number(form.distanceKm);
  const previewPace =
    durationSec !== null && distance > 0
      ? formatPace(paceSecPerKm(durationSec, distance))
      : null;

  async function verify() {
    if (durationSec === null || !(distance > 0)) {
      setError("Enter a valid distance and a time like 27:28 or 1:02:03.");
      return;
    }
    setSaving(true);
    setError(null);
    const supabase = createClient();

    const { error: insertError } = await supabase
      .from("strava_activities")
      .insert({
        user_id: submission.user_id,
        name: form.name,
        date: form.date,
        distance_km: distance,
        duration_min: durationSec / 60,
        elevation_m: Number(form.elevationM || 0),
      });
    if (insertError) {
      setError(insertError.message);
      setSaving(false);
      return;
    }

    const { error: updateError } = await supabase
      .from("progress_submissions")
      .update({ status: "verified", reviewed_at: new Date().toISOString() })
      .eq("id", submission.id);
    setSaving(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    onUpdated();
  }

  async function reject() {
    setSaving(true);
    const supabase = createClient();
    await supabase
      .from("progress_submissions")
      .update({ status: "rejected", reviewed_at: new Date().toISOString() })
      .eq("id", submission.id);
    setSaving(false);
    onUpdated();
  }

  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">
            {submission.user_email ?? submission.user_id}
          </p>
          <p className="text-xs text-ink/45">
            {new Date(submission.created_at).toLocaleString()}
          </p>
          {submission.note && (
            <p className="mt-1 text-sm text-ink/70">{submission.note}</p>
          )}
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${statusStyles[submission.status]}`}
        >
          {submission.status}
        </span>
      </div>

      {imageUrl && (
        <a
          href={imageUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-3 block overflow-hidden rounded-xl border border-ink/10"
        >
          {/* Admin-only tool viewing per-submission signed URLs: plain
              <img> is simpler here than wiring next/image for a one-off
              preview. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt="Submitted Strava screenshot"
            className="h-40 w-full object-cover"
          />
        </a>
      )}

      {submission.status === "pending" && (
        <div className="mt-3">
          {!expanded ? (
            <div className="flex gap-2">
              <Button onClick={() => setExpanded(true)} variant="brick" size="md">
                <Check className="h-4 w-4" /> Verify
              </Button>
              <Button
                onClick={reject}
                variant="outline-brick"
                size="md"
                disabled={saving}
              >
                <X className="h-4 w-4" /> Reject
              </Button>
            </div>
          ) : (
            <div className="mt-2 space-y-2 rounded-xl bg-ink/5 p-3">
              <div className="grid grid-cols-2 gap-2">
                <Field
                  label="Activity name"
                  value={form.name}
                  onChange={(v) => setForm((f) => ({ ...f, name: v }))}
                />
                <Field
                  label="Date"
                  type="date"
                  value={form.date}
                  onChange={(v) => setForm((f) => ({ ...f, date: v }))}
                />
                <Field
                  label="Distance (km)"
                  type="number"
                  value={form.distanceKm}
                  onChange={(v) => setForm((f) => ({ ...f, distanceKm: v }))}
                />
                <Field
                  label="Time (mm:ss or h:mm:ss)"
                  placeholder="27:28"
                  value={form.duration}
                  onChange={(v) => setForm((f) => ({ ...f, duration: v }))}
                />
                <Field
                  label="Elevation (m)"
                  type="number"
                  value={form.elevationM}
                  onChange={(v) => setForm((f) => ({ ...f, elevationM: v }))}
                />
              </div>
              <p className="text-xs text-ink/60">
                {previewPace
                  ? `Pace will be ${previewPace} /km, check it matches the screenshot.`
                  : form.duration
                    ? "Time not understood. Use 27:28 or 1:02:03."
                    : "Pace is calculated from distance and time."}
              </p>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <div className="flex gap-2">
                <Button
                  onClick={verify}
                  variant="brick"
                  size="md"
                  disabled={saving || !(distance > 0) || durationSec === null}
                >
                  {saving ? <Spinner className="h-4 w-4" /> : "Save & verify"}
                </Button>
                <Button
                  onClick={() => setExpanded(false)}
                  variant="outline-brick"
                  size="md"
                  disabled={saving}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-[11px] uppercase tracking-wide text-ink/45">
        {label}
      </span>
      <input
        type={type}
        step={type === "number" ? "any" : undefined}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-0.5 w-full rounded-lg border border-ink/10 bg-white p-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brick/30"
      />
    </label>
  );
}
