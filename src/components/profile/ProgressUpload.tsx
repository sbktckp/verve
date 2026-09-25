"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Clock, Upload, XCircle } from "lucide-react";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import { createClient } from "@/lib/supabase/client";

type SubmissionStatus = "pending" | "verified" | "rejected";
type Submission = {
  id: string;
  status: SubmissionStatus;
  createdAt: string;
  note: string | null;
};

export default function ProgressUpload({
  userId,
  userEmail,
}: {
  userId: string;
  userEmail: string;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<Submission[]>([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);

  const loadHistory = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("progress_submissions")
      .select("id, status, created_at, note")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    setHistory(
      (data ?? []).map((r) => ({
        id: r.id,
        status: r.status,
        createdAt: r.created_at,
        note: r.note,
      }))
    );
    setHistoryLoaded(true);
  }, [userId]);

  useEffect(() => {
    // loadHistory's setState calls run inside its own async body after a
    // network round trip, not synchronously during this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadHistory();
  }, [loadHistory]);

  async function handleSubmit() {
    if (!file) return;
    setSubmitting(true);
    setError(null);

    const supabase = createClient();
    const path = `${userId}/${Date.now()}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from("progress-screenshots")
      .upload(path, file);
    if (uploadError) {
      setError(uploadError.message);
      setSubmitting(false);
      return;
    }

    const { error: insertError } = await supabase
      .from("progress_submissions")
      .insert({
        user_id: userId,
        user_email: userEmail,
        image_path: path,
        note: note.trim() || null,
      });
    setSubmitting(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }

    setFile(null);
    setNote("");
    loadHistory();
  }

  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-5">
      <p className="text-sm font-semibold text-ink">Upload your progress, flex those stats</p>
      <p className="mt-1 text-sm text-ink/60">
        Share a screenshot of your Strava activity stats. The Verve team
        reviews it and updates your stats here once it&apos;s verified.
      </p>

      <div className="mt-4 space-y-3">
        <label className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brick border-ink/20 px-3 text-sm font-medium text-ink/70 hover:border-brick/40 hover:text-brick">
          <Upload className="h-4 w-4 shrink-0" />
          <span className="truncate">
            {file ? file.name : "Choose a screenshot"}
          </span>
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>

        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note (e.g. September mileage)"
          aria-label="Optional note"
          rows={2}
          className="w-full resize-none rounded-lg border border-ink/10 bg-cream/40 p-3 text-sm text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-brick/30"
        />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button
          onClick={handleSubmit}
          variant="brick"
          size="md"
          className="w-full"
          disabled={!file || submitting}
        >
          {submitting ? <Spinner className="h-4 w-4" /> : "Submit for review"}
        </Button>
      </div>

      {historyLoaded && history.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-ink/45">
            Submission history
          </p>
          <div className="space-y-2">
            {history.map((s) => (
              <div
                key={s.id}
                className="flex items-start gap-2 rounded-xl bg-ink/5 p-3 text-sm text-ink/70"
              >
                <StatusIcon status={s.status} />
                <div className="min-w-0 flex-1">
                  <p>
                    <span className="font-medium capitalize text-ink">
                      {s.status}
                    </span>
                    <span className="text-ink/40">
                      {" "}
                      · {new Date(s.createdAt).toLocaleDateString()}
                    </span>
                  </p>
                  {s.note && (
                    <p className="mt-0.5 truncate text-ink/50">{s.note}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatusIcon({ status }: { status: SubmissionStatus }) {
  if (status === "verified")
    return <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />;
  if (status === "rejected")
    return <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />;
  return <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />;
}
