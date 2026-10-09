"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import Button from "@/components/ui/Button";
import { RatingSlider } from "@/components/runs/RegistrationDetailsForm";

// Shown under the ticket for runs that ask the mental health question, until
// the runner has answered it.
export default function RatingPrompt({
  registrationId,
  onSaved,
}: {
  registrationId: string;
  onSaved: (rating: number) => void;
}) {
  const [rating, setRating] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (rating === null || saving) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/registrations/rating", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationId, rating }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Couldn't save, try again");
      onSaved(data.rating);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save, try again");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-4 shadow-sm sm:p-5">
      <RatingSlider value={rating} onChange={setRating} />
      {error && (
        <p role="alert" className="mt-3 text-sm font-semibold text-brick">
          {error}
        </p>
      )}
      {rating !== null && (
        <Button
          onClick={save}
          variant="brick"
          size="lg"
          className="mt-3 w-full"
          disabled={saving}
        >
          <Check className="mr-2 h-4 w-4" />
          {saving ? "Saving…" : "Save my answer"}
        </Button>
      )}
    </div>
  );
}
