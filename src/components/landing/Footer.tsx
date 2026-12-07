"use client";

import Link from "next/link";
import LogoMark from "@/components/ui/LogoMark";
import { useAuth } from "@/lib/store";
import { CHRISTMAS } from "@/lib/festive";

const clubLinks = [
  { href: "/", label: "Home" },
  { href: "/runs", label: "Runs" },
  { href: "/community", label: "Community" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
];

const legalLinks = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/cookies", label: "Cookies" },
  { href: "/refunds", label: "Refunds" },
];

export default function Footer() {
  const { user, ready } = useAuth();
  const accountLinks =
    ready && user
      ? [{ href: "/profile", label: "Profile" }]
      : [{ href: "/auth", label: "Sign In" }];
  const columns = [
    { title: "Club", links: clubLinks },
    { title: "Account", links: accountLinks },
    { title: "Legal", links: legalLinks },
  ];

  return (
    <footer className={`relative text-cream ${CHRISTMAS ? "bg-xmas-dark" : "bg-brick"}`}>
      {CHRISTMAS && (
        <>
          <span className="snowcap" />
          {/* Santa's sleigh crossing the sky, and a snowy treeline */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-4 h-10 overflow-hidden">
            <span className="sleigh absolute top-1 whitespace-nowrap text-2xl">🦌🦌🛷</span>
          </div>
          <svg aria-hidden viewBox="0 0 1200 60" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-12 w-full opacity-40">
            {Array.from({ length: 30 }).map((_, i) => {
              const x = i * 41 + 10;
              const h = 22 + ((i * 17) % 30);
              return <polygon key={i} points={`${x - 14},60 ${x},${60 - h} ${x + 14},60`} fill="#4a0612" />;
            })}
          </svg>
        </>
      )}
      <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 sm:py-20">
        <div className="flex flex-col gap-10 sm:flex-row sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <LogoMark color="cream" className="h-8 w-8" />
              <span className="font-display text-xl tracking-wide">VERVE</span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-cream/70">
              One of East India&apos;s leading running clubs, built different
              on discipline, community, and every pace welcome. Come through.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:flex sm:gap-12">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="text-xs font-bold uppercase tracking-widest text-cream/50">
                  {col.title}
                </p>
                <ul className="mt-3 space-y-2">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="text-sm text-cream/85 hover:text-cream"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col-reverse items-center gap-4 border-t border-cream/15 pt-6 sm:flex-row sm:justify-between">
          <p className="text-xs text-cream/50">
            © {new Date().getFullYear()} Verve Run Club. All paces welcome.
          </p>
          <p className="text-xs text-cream/50">
            {CHRISTMAS
              ? "Merry Christmas & a fast new year 🎄"
              : "Built for runners, by runners. Fr fr."}
          </p>
        </div>
      </div>
    </footer>
  );
}
