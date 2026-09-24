import type { Metadata } from "next";
import { NO_INDEX } from "@/lib/seo";

export const metadata: Metadata = { title: "Sign In", ...NO_INDEX };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
