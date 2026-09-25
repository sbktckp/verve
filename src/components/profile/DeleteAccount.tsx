"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";

export default function DeleteAccount({
  upcomingRuns,
}: {
  upcomingRuns: number;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirmDelete() {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/account/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: true }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Couldn't delete your account. Try again.");
      setBusy(false);
      return;
    }
    // The session is gone; a full navigation resets all client state.
    window.location.href = "/";
  }

  return (
    <section className="mt-16 border-t border-ink/10 pt-8">
      <h2 className="font-display text-xl tracking-wide text-ink">
        Delete account
      </h2>
      <p className="mt-2 text-sm text-ink/60">
        Permanently erases your profile, photo, registrations, results,
        screenshots and comments. Payment records are kept by our payment
        processor as the law requires. This can&apos;t be undone.
      </p>

      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-4 text-sm font-semibold text-brick underline underline-offset-4"
        >
          Delete my account
        </button>
      ) : (
        <div
          role="alertdialog"
          aria-label="Confirm account deletion"
          className="mt-4 rounded-2xl border border-brick/30 bg-brick/5 p-4"
        >
          <p className="text-sm font-semibold text-ink">
            Are you sure you want to delete your account?
          </p>
          {upcomingRuns > 0 && (
            <p className="mt-2 text-sm text-ink/70">
              You are registered for {upcomingRuns} run
              {upcomingRuns > 1 ? "s" : ""}. Deleting your account cancels
              {upcomingRuns > 1 ? " them" : " it"} and any fee paid is not refunded, under our refund
              policy.
            </p>
          )}
          {error && (
            <p role="alert" className="mt-2 text-sm text-red-600">
              {error}
            </p>
          )}
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Button
              onClick={confirmDelete}
              variant="brick"
              disabled={busy}
              autoFocus
            >
              {busy ? <Spinner className="h-4 w-4" /> : "Yes, delete everything"}
            </Button>
            <Button
              onClick={() => setOpen(false)}
              variant="ghost-ink"
              disabled={busy}
            >
              Keep my account
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
