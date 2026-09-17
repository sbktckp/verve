"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { formatRunDateLong } from "@/lib/format";
import type { Announcement } from "@/lib/types";
import EventAnnouncementCard from "@/components/community/EventAnnouncementCard";
import CommentsSection from "@/components/community/CommentsSection";

export default function EventDetail({
  announcement: a,
}: {
  announcement: Announcement;
}) {
  return (
    <div className="pb-16">
      <Link
        href="/community"
        className="fixed left-4 top-20 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-ink/30 text-cream backdrop-blur-sm sm:left-6"
      >
        <ArrowLeft className="h-5 w-5" />
      </Link>

      <div className="relative flex h-40 items-center bg-gradient-to-br from-brick via-brick-dark to-ink sm:h-52">
        <div className="mx-auto w-full max-w-3xl px-6 text-cream sm:px-8">
          <span className="rounded-full bg-cream/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ink">
            Community Event
          </span>
          <h1 className="mt-3 font-display text-3xl leading-[0.95] tracking-tight sm:text-5xl">
            {a.title}
          </h1>
          <p className="mt-2 text-sm text-cream/70">
            Posted by {a.author} · Event on {formatRunDateLong(a.meta!.eventDate)}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-6 sm:px-8">
        <div className="mt-8">
          <EventAnnouncementCard title="" body={a.body} meta={a.meta!} />
        </div>

        <div className="mt-8">
          <h2 className="mb-3 font-display text-2xl tracking-wide text-ink">
            Discussion
          </h2>
          <CommentsSection announcementId={a.id} />
        </div>
      </div>
    </div>
  );
}
