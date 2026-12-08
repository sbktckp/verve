"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { motion, useScroll, useSpring } from "framer-motion";
import LogoMark from "@/components/ui/LogoMark";
import Button from "@/components/ui/Button";
import { useAuth } from "@/lib/store";
import { useIsAdmin } from "@/lib/useIsAdmin";
import { CHRISTMAS } from "@/lib/festive";
import StringLights from "@/components/festive/StringLights";
import SantaHat from "@/components/festive/SantaHat";
import HollySprig from "@/components/festive/HollySprig";

const baseLinks = [
  { href: "/", label: "Home" },
  { href: "/runs", label: "Runs" },
  { href: "/community", label: "Community" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
];

export default function TopNav() {
  const pathname = usePathname();
  const { user, ready } = useAuth();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.4,
  });
  // Asks the server: ADMIN_EMAILS is server-only, so it is empty in the browser.
  const isAdmin = useIsAdmin();
  const links = isAdmin
    ? [...baseLinks, { href: "/admin", label: "Admin" }]
    : baseLinks;

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/90 backdrop-blur-md">
      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className={clsx(
          "absolute inset-x-0 top-0 h-[3px] origin-left",
          CHRISTMAS ? "candy-cane" : "bg-brick"
        )}
      />
      {CHRISTMAS && <StringLights />}
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="relative">
            <LogoMark color="brick" className="h-8 w-8" />
            {CHRISTMAS && (
              <SantaHat className="santa-hat absolute -left-2 -top-3.5 h-5 w-7 origin-bottom-right -rotate-[18deg]" />
            )}
          </span>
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
                  "relative py-1 text-sm font-semibold uppercase tracking-wide transition-colors",
                  active
                    ? CHRISTMAS
                      ? "text-xmas"
                      : "text-brick"
                    : "text-ink/60 hover:text-ink"
                )}
              >
                {label}
                {active && (
                  <motion.span
                    layoutId="topnav-underline"
                    className={clsx(
                      "absolute inset-x-0 -bottom-1.5 rounded-full",
                      CHRISTMAS ? "candy-cane h-1" : "h-0.5 bg-brick"
                    )}
                    transition={{ type: "spring", stiffness: 500, damping: 36 }}
                  >
                    {CHRISTMAS && (
                      <HollySprig className="absolute -right-3 -top-2 h-3 w-5" />
                    )}
                  </motion.span>
                )}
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
                Lock In a Run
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
