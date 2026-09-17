"use client";

import { useState } from "react";
import { Megaphone, MessageCircle, Pin } from "lucide-react";
import type { Announcement, Comment } from "@/lib/types";
import { formatRunDate } from "@/lib/format";
import { useAuth } from "@/lib/store";
import { createClient } from "@/lib/supabase/client";
import Button from "@/components/ui/Button";
import EventAnnouncementCard from "@/components/community/EventAnnouncementCard";

export default function AnnouncementCard({ a }: { a: Announcement }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);

  async function toggle() {
    setOpen((v) => !v);
    if (loaded) return;
    const supabase = createClient();
    const { data, error } = await supabase
      .from("announcement_comments")
      .select("id, announcement_id, author, body, created_at")
      .eq("announcement_id", a.id)
      .order("created_at", { ascending: true });
    if (!error && data) {
      setComments(
        data.map((c) => ({
          id: c.id,
          announcementId: c.announcement_id,
          author: c.author,
          body: c.body,
          date: c.created_at,
        }))
      );
    }
    setLoaded(true);
  }

  async function postComment() {
    if (!draft.trim() || !user) return;
    setPosting(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("announcement_comments")
      .insert({
        announcement_id: a.id,
        user_id: user.id,
        author: user.name,
        body: draft.trim(),
      })
      .select("id, announcement_id, author, body, created_at")
      .single();
    setPosting(false);
    if (error || !data) return;
    setComments((prev) => [
      ...prev,
      {
        id: data.id,
        announcementId: data.announcement_id,
        author: data.author,
        body: data.body,
        date: data.created_at,
      },
    ]);
    setDraft("");
  }

  const isEvent = a.kind === "event" && !!a.meta;

  return (
    <div
      className={
        isEvent
          ? "rounded-2xl"
          : "rounded-2xl border border-ink/10 bg-white/60 p-4 sm:p-5"
      }
    >
      {isEvent ? (
        <>
          <EventAnnouncementCard title={a.title} body={a.body} meta={a.meta!} />
          <div className="mt-3 flex items-center gap-x-2 px-1 text-xs text-ink/45">
            {a.pinned && <Pin className="h-3.5 w-3.5 text-brick" />}
            {a.author} · {formatRunDate(a.date)}
            <button
              onClick={toggle}
              className="ml-auto flex items-center gap-1.5 font-medium text-ink/50 hover:text-brick"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {comments.length > 0
                ? `${comments.length} comment${comments.length === 1 ? "" : "s"}`
                : "Comment"}
            </button>
          </div>
        </>
      ) : (
        <div className="flex items-start gap-4">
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

            <button
              onClick={toggle}
              className="mt-3 flex items-center gap-1.5 text-xs font-medium text-ink/50 hover:text-brick"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {comments.length > 0
                ? `${comments.length} comment${comments.length === 1 ? "" : "s"}`
                : "Comment"}
            </button>
          </div>
        </div>
      )}

      {open && (
        <div
          className={
            isEvent
              ? "mt-3 space-y-3 border-t border-ink/10 pt-3"
              : "mt-3 space-y-3 border-t border-ink/10 pt-3 pl-14"
          }
        >
          {comments.map((c) => (
            <div key={c.id} className="text-sm">
              <span className="font-medium text-ink">{c.author}</span>
              <span className="ml-2 text-xs text-ink/40">
                {formatRunDate(c.date.slice(0, 10))}
              </span>
              <p className="text-ink/70">{c.body}</p>
            </div>
          ))}
          {loaded && comments.length === 0 && (
            <p className="text-sm text-ink/40">No comments yet.</p>
          )}

          {user ? (
            <div className="flex gap-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a comment..."
                className="w-full rounded-lg border border-ink/10 bg-cream px-3 py-2 text-sm text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-brick/30"
                onKeyDown={(e) => {
                  if (e.key === "Enter") postComment();
                }}
              />
              <Button
                variant="brick"
                size="md"
                onClick={postComment}
                disabled={posting || !draft.trim()}
              >
                Reply
              </Button>
            </div>
          ) : (
            <p className="text-xs text-ink/40">Sign in to comment.</p>
          )}
        </div>
      )}
    </div>
  );
}
