import Kicker from "@/components/festive/Kicker";
import { ArrowRight, Bell, Megaphone } from "lucide-react";
import { CHRISTMAS } from "@/lib/festive";
import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";
import { getAnnouncements } from "@/lib/supabase/queries";
import { formatRunDate } from "@/lib/format";

export default async function CommunityPreview() {
  const latest = (await getAnnouncements()).slice(0, 3);

  return (
    <section className="mx-auto max-w-6xl px-6 py-16 sm:px-8 sm:py-24">
      <Reveal>
        <Kicker>
          Community
        </Kicker>
        <h2 className="mt-3 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
          The tea on what&apos;s happening
        </h2>
      </Reveal>

      <div className="mt-10 space-y-3 sm:mt-14">
        {latest.map((a, i) => (
          <Reveal key={a.id} delay={i * 0.08}>
            <div className={`group relative flex items-start gap-4 overflow-hidden rounded-2xl border bg-white/50 p-4 transition-all duration-300 sm:p-5 ${CHRISTMAS ? "border-xmas/20 hover:-translate-y-0.5 hover:border-xmas/50 hover:shadow-[0_10px_24px_-14px_var(--color-xmas)]" : "border-ink/10"}`}>
              {CHRISTMAS && <span aria-hidden className="candy-cane absolute inset-y-0 left-0 w-1.5" />}
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${CHRISTMAS ? "bg-xmas text-gold" : "bg-brick/10 text-brick"}`}>
                {CHRISTMAS ? <Bell className="bell-ring h-5 w-5" /> : <Megaphone className="h-5 w-5" />}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <h3 className="font-semibold text-ink">{a.title}</h3>
                  <span className="text-xs text-ink/50">
                    {formatRunDate(a.date)}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-ink/70">{a.body}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal delay={0.2} className="mt-10 flex justify-center sm:mt-14">
        <Button href="/community" variant="outline-brick" size="lg">
          Pull up to Community <ArrowRight className="h-4 w-4" />
        </Button>
      </Reveal>
    </section>
  );
}
