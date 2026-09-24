import type { Metadata } from "next";
import { SITE_DESCRIPTION, pageMetadata } from "@/lib/seo";
import Hero from "@/components/landing/Hero";
import AboutSection from "@/components/landing/AboutSection";
import GalleryPreview from "@/components/landing/GalleryPreview";
import UpcomingRunsPreview from "@/components/landing/UpcomingRunsPreview";
import CommunityPreview from "@/components/landing/CommunityPreview";
import Footer from "@/components/landing/Footer";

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
      <AboutSection />
      <GalleryPreview />
      <UpcomingRunsPreview />
      <CommunityPreview />
      <Footer />
    </>
  );
}
