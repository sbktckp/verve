import { Megaphone, Pin } from "lucide-react";
import type { Announcement } from "@/lib/types";
import { formatRunDate } from "@/lib/format";

export default function AnnouncementCard({ a }: { a: Announcement }) {
  return (
    <div className="flex items-start gap-4 rounded-2xl border border-ink/10 bg-white/60 p-4 sm:p-5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brick/10 text-brick">
        <Megaphone className="h-5 w-5" />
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
      </div>
    </div>
  );
}
