"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardCheck,
  LayoutDashboard,
  Megaphone,
  Mail,
  QrCode,
  RefreshCw,
  Route,
  Sparkles,
  Wallet,
} from "lucide-react";

const GROUPS: { label: string; items: { href: string; label: string; icon: typeof Route }[] }[] = [
  {
    label: "Manage",
    items: [
      { href: "/admin", label: "Overview", icon: LayoutDashboard },
      { href: "/admin/runs", label: "Runs", icon: Route },
      { href: "/admin/finance", label: "Finance", icon: Wallet },
      { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
      { href: "/admin/reviews", label: "Progress reviews", icon: ClipboardCheck },
    ],
  },
  {
    label: "Event day",
    items: [{ href: "/admin/scan", label: "Check-in scanner", icon: QrCode }],
  },
  {
    label: "Tools",
    items: [
      { href: "/admin/reconcile", label: "Payments", icon: RefreshCw },
      { href: "/admin/mystery", label: "Mystery interest", icon: Sparkles },
      { href: "/admin/emails", label: "Email previews", icon: Mail },
    ],
  },
];

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const flat = GROUPS.flatMap((g) => g.items);

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col lg:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-ink/10 lg:block">
        <nav className="sticky top-20 space-y-6 px-4 py-8">
          <p className="px-3 text-[11px] font-bold uppercase tracking-[0.2em] text-brick">
            Verve admin
          </p>
          {GROUPS.map((g) => (
            <div key={g.label}>
              <p className="px-3 text-[11px] font-semibold uppercase tracking-widest text-ink/40">
                {g.label}
              </p>
              <ul className="mt-2 space-y-0.5">
                {g.items.map(({ href, label, icon: Icon }) => {
                  const active = isActive(pathname, href);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                          active ? "bg-ink text-cream" : "text-ink/65 hover:bg-ink/5 hover:text-ink"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      {/* Mobile tab strip */}
      <nav className="sticky top-14 z-20 flex gap-1.5 overflow-x-auto border-b border-ink/10 bg-cream/95 px-4 py-2 backdrop-blur lg:hidden">
        {flat.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold ${
                active ? "bg-ink text-cream" : "bg-ink/5 text-ink/70"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </Link>
          );
        })}
      </nav>

      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
