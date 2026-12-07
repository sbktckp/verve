import { renderPageOg, OG_SIZE } from "@/lib/og-page";

export const alt = "Verve Run Club admin";
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default function Image() {
  return renderPageOg({ kicker: "Admin", title: ["Verve", "HQ"], subtitle: "Runs, registrations, check-ins and emails.", path: "/admin" });
}
