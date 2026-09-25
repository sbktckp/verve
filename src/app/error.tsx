"use client";

import Button from "@/components/ui/Button";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div
      role="alert"
      className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-6 py-16 text-center"
    >
      <p className="text-xs font-bold uppercase tracking-widest text-brick">
        Something broke
      </p>
      <h1 className="mt-3 font-display text-6xl tracking-wide text-ink sm:text-7xl">
        Tripped Up
      </h1>
      <p className="mt-5 max-w-md text-base text-ink/70">
        Something went wrong on our end. Try again, and if it keeps happening
        let us know.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button onClick={reset} variant="brick" size="lg">
          Try again
        </Button>
        <Button href="/" variant="outline-brick" size="lg">
          Back home
        </Button>
      </div>
    </div>
  );
}
