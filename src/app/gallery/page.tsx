import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";
import PitchBoard from "@/components/gallery/PitchBoard";
import Replay from "@/components/gallery/Replay";
import { GALLERY_PHOTOS } from "@/lib/gallery";

export const metadata: Metadata = {
  title: "Gallery · Verve Turf Social",
  description:
    "Photos from the Verve Turf Social. Toss the prints around the pitch, or scroll the film.",
};

const TICKER = "VERVE TURF SOCIAL ✦ ALL PACES ✦ ALL PLAYERS ✦ BAREFOOT OPTIONAL ✦ ";

export default function GalleryPage() {
  return (
    <>
      {/* Hero: the word TURF is filled with the team photo */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-6 pb-10 pt-10 sm:px-8 sm:pb-16 sm:pt-16">
          <Reveal>
            <span className="text-xs font-bold uppercase tracking-widest text-brick">
              Gallery
            </span>
          </Reveal>
          <h1 className="mt-3 select-none font-display uppercase leading-[0.82] tracking-tight">
            <span className="block text-[26vw] text-ink sm:text-[15rem]">Verve</span>
            <span
              className="-my-[0.16em] block bg-cover bg-clip-text py-[0.2em] text-[26vw] text-transparent sm:text-[15rem]"
              style={{
                backgroundImage:
                  "linear-gradient(rgb(178 50 38 / 0.5), rgb(178 50 38 / 0.5)), url(/gallery/0335.webp)",
                WebkitTextStroke: "3px var(--color-ink)",
                backgroundPosition: "50% 62%",
              }}
            >
              Turf
            </span>
            <span
              className="block text-[26vw] sm:text-[15rem]"
              style={{ WebkitTextStroke: "2px var(--color-ink)", color: "transparent" }}
            >
              Social
            </span>
          </h1>
          <div aria-hidden className="pointer-events-none absolute right-[6%] top-24 hidden h-[26rem] w-[24rem] lg:block">
            <div className="absolute right-0 top-0 w-60 rotate-[7deg] rounded-[3px] bg-[#faf4e6] p-2 pb-8 shadow-[0_18px_40px_-14px_rgb(0_0_0/0.6)]">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image src="/gallery/0347.webp" alt="" fill sizes="240px" priority className="object-cover" style={{ objectPosition: "50% 60%" }} />
              </div>
            </div>
            <div className="absolute bottom-0 left-0 w-64 -rotate-[6deg] rounded-[3px] bg-[#faf4e6] p-2 pb-8 shadow-[0_18px_40px_-14px_rgb(0_0_0/0.6)]">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image src="/gallery/0338.webp" alt="" fill sizes="256px" className="object-cover" />
              </div>
            </div>
          </div>
          <Reveal delay={0.15}>
            <p className="mt-6 max-w-md text-base text-ink/70 sm:text-lg">
              Nine frames from the day the pack took over the pitch. Don&apos;t
              scroll past them politely. Grab them.
            </p>
          </Reveal>
        </div>

        <div className="overflow-hidden bg-brick py-3 text-cream">
          <div className="flex w-max animate-marquee whitespace-nowrap font-display text-xl uppercase tracking-widest sm:text-2xl">
            {[0, 1, 2, 3].map((n) => (
              <span key={n} aria-hidden={n > 0} className="px-2">
                {TICKER.repeat(2)}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive pitch */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-8 sm:py-20">
        <Reveal>
          <h2 className="mb-6 font-display text-4xl uppercase leading-[0.95] tracking-tight text-ink sm:mb-8 sm:text-6xl">
            The pitch
          </h2>
        </Reveal>
        <PitchBoard photos={GALLERY_PHOTOS} />
      </section>

      {/* Scroll-driven film */}
      <Replay photos={GALLERY_PHOTOS} />

      {/* Close */}
      <section className="mx-auto max-w-6xl px-6 py-16 text-center sm:px-8 sm:py-24">
        <Reveal>
          <h2 className="font-display text-4xl uppercase leading-[0.95] tracking-tight text-ink sm:text-6xl">
            Be in the next one
          </h2>
          <p className="mx-auto mt-4 max-w-md text-ink/70">
            Every frame here started with someone showing up. Your turn.
          </p>
          <div className="mt-8 flex justify-center">
            <Button href="/runs" variant="brick" size="lg">
              Join a Run <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}
