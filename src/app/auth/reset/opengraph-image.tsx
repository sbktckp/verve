import { renderPageOg, OG_SIZE } from "@/lib/og-page";

export const alt = "Reset your Verve Run Club password";
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default function Image() {
  return renderPageOg({ kicker: "Account", title: ["Reset your", "Password"], subtitle: "Set a new password and get back to the pack.", path: "/auth/reset" });
}
