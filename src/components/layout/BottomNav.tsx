"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, CalendarDays, Users, Images, Info, ShieldCheck } from "lucide-react";
import { clsx } from "clsx";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/store";
import { ADMIN_EMAILS } from "@/lib/admin";
import { CHRISTMAS } from "@/lib/festive";

const baseItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/runs", label: "Runs", icon: CalendarDays },
  { href: "/community", label: "Community", icon: Users },
  { href: "/gallery", label: "Gallery", icon: Images },
  { href: "/about", label: "About", icon: Info },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const isAdmin = !!user && ADMIN_EMAILS.includes(user.email);
  const items = isAdmin
    ? [...baseItems, { href: "/admin", label: "Admin", icon: ShieldCheck }]
    : baseItems;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-ink/10 bg-cream/95 backdrop-blur-sm md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="flex items-stretch justify-around">
        {items.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className={clsx(
                  "relative flex h-16 min-w-11 flex-col items-center justify-center gap-1 text-[11px] font-medium tracking-wide transition-colors active:scale-90",
                  active ? (CHRISTMAS ? "text-xmas" : "text-brick") : "text-ink/50"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="bottomnav-pill"
                    className={clsx(
                      "absolute inset-x-3 top-0 rounded-full",
                      CHRISTMAS ? "candy-cane h-1" : "h-0.5 bg-brick"
                    )}
                    transition={{ type: "spring", stiffness: 500, damping: 36 }}
                  />
                )}
                <Icon
                  className={clsx(
                    "h-6 w-6 transition-transform duration-300",
                    active && "-translate-y-0.5 scale-110"
                  )}
                  strokeWidth={active ? 2.5 : 2}
                  fill={active ? "currentColor" : "none"}
                  fillOpacity={active ? 0.12 : 0}
                />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
