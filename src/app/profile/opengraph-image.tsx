import { renderPageOg, OG_SIZE } from "@/lib/og-page";

export const alt = "Your Verve Run Club runner profile";
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default function Image() {
  return renderPageOg({ kicker: "Profile", title: ["Your Runner", "Profile"], subtitle: "Your tickets, your km, your pace and every run you have done with Verve.", path: "/profile" });
}
