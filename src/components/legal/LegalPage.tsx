import type { ReactNode } from "react";
import { LEGAL } from "@/lib/legal";

export default function LegalPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12 sm:px-8 sm:py-16">
      <p className="text-xs font-bold uppercase tracking-widest text-brick">
        Legal
      </p>
      <h1 className="mt-2 font-display text-5xl tracking-wide text-ink sm:text-6xl">
        {title}
      </h1>
      <p className="mt-3 text-sm text-ink/55">Last updated {LEGAL.updated}</p>
      {intro && <p className="mt-6 text-base text-ink/75">{intro}</p>}

      <div className="mt-8 space-y-8 text-[15px] leading-relaxed text-ink/75 [&_a]:font-semibold [&_a]:text-brick [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mb-3 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:tracking-wide [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:space-y-1.5 [&_strong]:text-ink">
        {children}
      </div>
    </div>
  );
}
