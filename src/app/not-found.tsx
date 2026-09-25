import type { Metadata } from "next";
import Button from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-brick">
        Error 404
      </p>
      <h1 className="mt-3 font-display text-7xl tracking-wide text-ink sm:text-8xl">
        Off Route
      </h1>
      <p className="mt-5 max-w-md text-base text-ink/70">
        This page doesn&apos;t exist, or the run it belonged to has moved. Head
        back to the track and find your next run.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button href="/" variant="brick" size="lg">
          Back home
        </Button>
        <Button href="/runs" variant="outline-brick" size="lg">
          See runs
        </Button>
      </div>
    </div>
  );
}
