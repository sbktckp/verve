import { renderPageOg, OG_SIZE } from "@/lib/og-page";

export const alt = "Verve Run Club refund policy";
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default function Image() {
  return renderPageOg({ kicker: "Legal", title: ["Refund", "Policy"], subtitle: "When a registration can be refunded, transferred or cancelled.", path: "/refunds" });
}
