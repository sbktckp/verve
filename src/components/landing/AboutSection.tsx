import Reveal from "@/components/ui/Reveal";
import SunDivider from "@/components/ui/SunDivider";

const stats = [
  { value: "300+", label: "Active runners" },
  { value: "4x", label: "Group runs / week" },
  { value: "18", label: "Races hosted" },
];

export default function AboutSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16 sm:px-8 sm:py-24">
      <Reveal>
        <span className="text-xs font-bold uppercase tracking-widest text-brick">
          About Verve
        </span>
        <h2 className="mt-3 max-w-2xl font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl md:text-6xl">
          Not a race club. A running habit, shared.
        </h2>
        <p className="mt-5 max-w-xl text-base text-ink/70 sm:text-lg">
          Verve started as five friends meeting at the campus gate before 7 AM
          lectures. Now we&apos;re a few hundred deep — first-years to final
          years, sprinters to shufflers. We show up, we run, we get breakfast
          after.
        </p>
      </Reveal>

      <Reveal delay={0.1} className="mt-12 grid grid-cols-3 gap-4 sm:mt-16 sm:gap-8">
        {stats.map((s) => (
          <div key={s.label} className="text-center sm:text-left">
            <p className="font-display text-4xl text-brick sm:text-5xl">
              {s.value}
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wide text-ink/60 sm:text-sm">
              {s.label}
            </p>
          </div>
        ))}
      </Reveal>

      <SunDivider className="mt-16 text-ink sm:mt-20" />
    </section>
  );
}
