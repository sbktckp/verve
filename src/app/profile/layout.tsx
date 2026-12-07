import type { Metadata } from "next";
import { NO_INDEX, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    path: "/profile",
    title: "Your Profile",
    description: "Your Verve Run Club tickets, km, pace and run history.",
    image: null,
  }),
  ...NO_INDEX,
};

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return children;
}
