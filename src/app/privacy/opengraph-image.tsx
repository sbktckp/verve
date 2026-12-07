import { renderPageOg, OG_SIZE } from "@/lib/og-page";

export const alt = "Verve Run Club privacy policy";
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default function Image() {
  return renderPageOg({ kicker: "Legal", title: ["Privacy", "Policy"], subtitle: "What data we collect, why, and your rights under India's DPDP Act, 2023.", path: "/privacy" });
}
