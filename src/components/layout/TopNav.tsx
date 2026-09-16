"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import LogoMark from "@/components/ui/LogoMark";
import Button from "@/components/ui/Button";
import { useAuth } from "@/lib/store";
import { ADMIN_EMAILS } from "@/lib/admin";

const baseLinks = [
  { href: "/", label: "Home" },
  { href: "/runs", label: "Runs" },
  { href: "/community", label: "Community" },
  { href: "/about", label: "About" },
];

export default function TopNav() {
  const pathname = usePathname();
  const { user, ready } = useAuth();
  const isAdmin = !!user && ADMIN_EMAILS.includes(user.email);
  const links = isAdmin
    ? [...baseLinks, { href: "/admin", label: "Admin" }]
    : baseLinks;

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <LogoMark color="brick" className="h-8 w-8" />
          <span className="font-display text-xl tracking-wide text-ink">
            VERVE
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {links.map(({ href, label }) => {
            const active =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={clsx(
                  "text-sm font-semibold uppercase tracking-wide transition-colors",
                  active ? "text-brick" : "text-ink/60 hover:text-ink"
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {ready && user ? (
            <>
              <Link
                href="/profile"
                className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brick font-display text-sm text-cream"
                aria-label="Your profile"
              >
                {user.avatarUrl ? (
                  <Image
                    src={user.avatarUrl}
                    alt=""
                    width={40}
                    height={40}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  user.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()
                )}
              </Link>
              <Button href="/runs" variant="brick" size="md">
                Join a Run
              </Button>
            </>
          ) : (
            <Button href="/auth" variant="brick" size="md">
              Sign In
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
