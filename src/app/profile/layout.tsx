import type { Metadata } from "next";
import { NO_INDEX } from "@/lib/seo";

export const metadata: Metadata = { title: "Your Profile", ...NO_INDEX };

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return children;
}
