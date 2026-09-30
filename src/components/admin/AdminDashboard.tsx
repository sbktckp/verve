"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { QrCode, RefreshCw, Sparkles, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import SubmissionCard, { type Submission } from "./SubmissionCard";

type Filter = "pending" | "all";

export default function AdminDashboard() {
  const [filter, setFilter] = useState<Filter>("pending");
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    let query = supabase
      .from("progress_submissions")
      .select("*")
      .order("created_at", { ascending: false });
    if (filter === "pending") query = query.eq("status", "pending");

    const { data } = await query;
    const rows = (data ?? []) as Submission[];
    setSubmissions(rows);

    const urls: Record<string, string> = {};
    await Promise.all(
      rows.map(async (row) => {
        const { data: signed } = await supabase.storage
          .from("progress-screenshots")
          .createSignedUrl(row.image_path, 3600);
        if (signed) urls[row.id] = signed.signedUrl;
      })
    );
    setImageUrls(urls);
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    // load()'s setState calls happen inside its async body after network
    // round trips, not synchronously during this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:px-8 sm:py-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-brick">
            Admin
          </span>
          <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
            Progress Review, let&apos;s check the receipts
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
          <Link
            href="/admin/runs"
            className="flex items-center gap-2 rounded-full bg-ink/5 px-4 py-2.5 text-sm font-semibold text-ink"
          >
            <Users className="h-4 w-4" /> Runs
          </Link>
          <Link
            href="/admin/mystery"
            className="flex items-center gap-2 rounded-full bg-ink/5 px-4 py-2.5 text-sm font-semibold text-ink"
          >
            <Sparkles className="h-4 w-4" /> Mystery
          </Link>
          <Link
            href="/admin/reconcile"
            className="flex items-center gap-2 rounded-full bg-ink/5 px-4 py-2.5 text-sm font-semibold text-ink"
          >
            <RefreshCw className="h-4 w-4" /> Reconcile
          </Link>
          <Link
            href="/admin/scan"
            className="flex items-center gap-2 rounded-full bg-brick px-4 py-2.5 text-sm font-semibold text-cream"
          >
            <QrCode className="h-4 w-4" /> Scan
          </Link>
        </div>
      </div>

      <div className="mt-6 inline-flex rounded-full bg-ink/5 p-1">
        {(["pending", "all"] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-5 py-2 text-sm font-semibold uppercase tracking-wide transition-colors ${
              filter === f ? "bg-brick text-cream" : "text-ink/60"
            }`}
          >
            {f === "pending" ? "Pending" : "All"}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        {loading && (
          <p className="text-sm text-ink/50">Loading submissions…</p>
        )}
        {!loading && submissions.length === 0 && (
          <p className="text-sm text-ink/50">Nothing here, all caught up.</p>
        )}
        {submissions.map((s) => (
          <SubmissionCard
            key={s.id}
            submission={s}
            imageUrl={imageUrls[s.id]}
            onUpdated={load}
          />
        ))}
      </div>
    </div>
  );
}
