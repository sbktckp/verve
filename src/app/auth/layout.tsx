import type { Metadata } from "next";
import { NO_INDEX, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    path: "/auth",
    title: "Sign In",
    description: "Sign in or create your Verve Run Club account to register for runs and track your km.",
    image: null,
  }),
  ...NO_INDEX,
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
