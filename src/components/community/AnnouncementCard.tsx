import Link from "next/link";
import { ArrowRight, CalendarClock, Megaphone, Pin } from "lucide-react";
import type { Announcement } from "@/lib/types";
import { formatRunDate, formatRunDateLong } from "@/lib/format";
import CommentsSection from "@/components/community/CommentsSection";

export default function AnnouncementCard({ a }: { a: Announcement }) {
  const isEvent = a.kind === "event" && !!a.meta;

  return (
    <div className="rounded-2xl border border-ink/10 bg-white/60 p-4 sm:p-5">
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brick/10 text-brick">
          {isEvent ? (
            <CalendarClock className="h-5 w-5" />
          ) : (
            <Megaphone className="h-5 w-5" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            {a.pinned && <Pin className="h-3.5 w-3.5 text-brick" />}
            <h3 className="font-semibold text-ink">{a.title}</h3>
            <span className="text-xs text-ink/45">
              {a.author} · {formatRunDate(a.date)}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-ink/70">{a.body}</p>

          {isEvent && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brick/10 px-3 py-1 text-xs font-semibold text-brick">
              <CalendarClock className="h-3.5 w-3.5" />
              {formatRunDateLong(a.meta!.eventDate)}
            </p>
          )}

          {isEvent && a.meta!.runId && (
            <Link
              href={`/runs/${a.meta!.runId}`}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brick px-4 py-2 text-xs font-bold uppercase tracking-wide text-cream transition-colors hover:bg-brick-dark"
            >
              View run <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}

          <CommentsSection announcementId={a.id} className="mt-3" />
        </div>
      </div>
    </div>
  );
}
