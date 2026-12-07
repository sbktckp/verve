import { renderPageOg, OG_SIZE } from "@/lib/og-page";

export const alt = "Verve Run Club terms and conditions";
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default function Image() {
  return renderPageOg({ kicker: "Legal", title: ["Terms &", "Conditions"], subtitle: "The rules for using the site and joining our runs, including the risk waiver.", path: "/terms" });
}
