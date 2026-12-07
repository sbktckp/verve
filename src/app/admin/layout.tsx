import type { Metadata } from "next";
import { NO_INDEX, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    path: "/admin",
    title: "Admin",
    description: "Verve Run Club admin.",
    image: null,
  }),
  ...NO_INDEX,
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
