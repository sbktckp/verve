import { renderPageOg, OG_SIZE } from "@/lib/og-page";

export const alt = "Verve Run Club cookie policy";
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default function Image() {
  return renderPageOg({ kicker: "Legal", title: ["Cookie", "Policy"], subtitle: "The few cookies Verve uses, and why no cookie banner is needed.", path: "/cookies" });
}
