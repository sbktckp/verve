import type { Metadata, Viewport } from "next";
import { Anton, Inter } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/layout/BottomNav";
import TopNav from "@/components/layout/TopNav";
import { AppProviders } from "@/lib/store";
import MotionProvider from "@/components/ui/MotionProvider";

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
  title: "Verve Run Club",
  description:
    "Verve Run Club: one of East India's leading running communities. Join structured training runs, track your stats, and race with the pack.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#b23226",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${anton.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-ink">
        <AppProviders>
          <MotionProvider>
            <TopNav />
            <main className="flex-1 pb-20 md:pb-0">{children}</main>
            <BottomNav />
          </MotionProvider>
        </AppProviders>
      </body>
    </html>
  );
}
