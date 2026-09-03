import Hero from "@/components/landing/Hero";
import AboutSection from "@/components/landing/AboutSection";
import UpcomingRunsPreview from "@/components/landing/UpcomingRunsPreview";
import CommunityPreview from "@/components/landing/CommunityPreview";
import Footer from "@/components/landing/Footer";

export default function Home() {
  return (
    <>
      <Hero />
      <AboutSection />
      <UpcomingRunsPreview />
      <CommunityPreview />
      <Footer />
    </>
  );
}
