"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/cookies", label: "Cookies" },
  { href: "/refunds", label: "Refunds" },
];

// Slim legal links on every page. The landing page has the full footer, which
// carries the same links, so this hides there.
export default function LegalLinks() {
  const pathname = usePathname();
  if (pathname === "/" || pathname.startsWith("/auth")) return null;

  return (
    <nav
      aria-label="Legal"
      className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-5 gap-y-1 px-6 py-6 text-xs text-ink/50"
    >
      {links.map((l) => (
        <Link key={l.href} href={l.href} className="hover:text-brick">
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
