import type { Metadata, Viewport } from "next";
import { Anton, Inter } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/layout/BottomNav";
import TopNav from "@/components/layout/TopNav";
import LegalLinks from "@/components/layout/LegalLinks";
import { AppProviders } from "@/lib/store";
import MotionProvider from "@/components/ui/MotionProvider";
import Snowfall from "@/components/festive/Snowfall";
import FestiveDock from "@/components/festive/FestiveDock";
import { CHRISTMAS } from "@/lib/festive";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, jsonLdString } from "@/lib/seo";

const anton = Anton({
  variable: "--font-anton",
  subsets: ["latin"],
  weight: "400",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Verve Run Club | Running Community in Bhubaneswar",
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Verve Run Club",
    "running club Bhubaneswar",
    "running community East India",
    "run club Odisha",
    "Bhubaneswar running events",
    "5K run Bhubaneswar",
    "Verve Turf Social",
  ],
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_IN",
    url: SITE_URL,
    title: "Verve Run Club | Running Community in Bhubaneswar",
    description: SITE_DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SportsOrganization",
      "@id": `${SITE_URL}#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/brand/logo-mark.png`,
      image: `${SITE_URL}/team/team-photo.jpg`,
      description: SITE_DESCRIPTION,
      sport: "Running",
      areaServed: "Bhubaneswar, Odisha, India",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Bhubaneswar",
        addressRegion: "Odisha",
        addressCountry: "IN",
      },
      founder: { "@type": "Person", name: "Aditi Bindal" },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}#website`,
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: "en-IN",
      publisher: { "@id": `${SITE_URL}#organization` },
    },
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#b23226",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      data-scroll-behavior="smooth"
      className={`${anton.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-ink">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(siteJsonLd) }}
        />
        <AppProviders>
          <MotionProvider>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brick focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-cream"
            >
              Skip to content
            </a>
            <TopNav />
            <main id="main" className="flex-1 pb-20 md:pb-0">
              {children}
              <LegalLinks />
            </main>
            <BottomNav />
            {CHRISTMAS && <Snowfall />}
            {CHRISTMAS && <FestiveDock />}
          </MotionProvider>
        </AppProviders>
      </body>
    </html>
  );
}
