import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { NO_INDEX, pageMetadata } from "@/lib/seo";
import { getAdminEmail } from "@/lib/adminAuth";
import AdminShell from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  ...pageMetadata({
    path: "/admin",
    title: "Admin",
    description: "Verve Run Club admin.",
    image: null,
  }),
  ...NO_INDEX,
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await getAdminEmail())) redirect("/");
  return <AdminShell>{children}</AdminShell>;
}
