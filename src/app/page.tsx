import type { Metadata } from "next";
import { SITE_DESCRIPTION, pageMetadata } from "@/lib/seo";
import Hero from "@/components/landing/Hero";
import AboutSection from "@/components/landing/AboutSection";
import GalleryPreview from "@/components/landing/GalleryPreview";
import UpcomingRunsPreview from "@/components/landing/UpcomingRunsPreview";
import CommunityPreview from "@/components/landing/CommunityPreview";
import HowItWorks from "@/components/landing/HowItWorks";
import CrewTeaser from "@/components/landing/CrewTeaser";
import Faq from "@/components/landing/Faq";
import FinalCta from "@/components/landing/FinalCta";
import Footer from "@/components/landing/Footer";
import AdventCalendar from "@/components/festive/AdventCalendar";
import ChristmasRunSpotlight from "@/components/festive/ChristmasRunSpotlight";
import { CHRISTMAS } from "@/lib/festive";
import Garland from "@/components/festive/Garland";

export const metadata: Metadata = pageMetadata({
  path: "/",
  image: null,
  title: "Verve Run Club | Running Community in Bhubaneswar, East India",
  description: SITE_DESCRIPTION,
  absoluteTitle: true,
});

export default function Home() {
  return (
    <>
      <Hero />
      {CHRISTMAS && <ChristmasRunSpotlight />}
      {CHRISTMAS && <AdventCalendar />}
      {CHRISTMAS && <Garland className="mt-6" />}
      <AboutSection />
      <HowItWorks />
      <GalleryPreview />
      <UpcomingRunsPreview />
      <CrewTeaser />
      {CHRISTMAS && <Garland />}
      <CommunityPreview />
      <Faq />
      <FinalCta />
      <Footer />
    </>
  );
}
