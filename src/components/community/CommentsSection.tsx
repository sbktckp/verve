"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import type { Comment } from "@/lib/types";
import { formatRunDate } from "@/lib/format";
import { useAuth } from "@/lib/store";
import { createClient } from "@/lib/supabase/client";
import Button from "@/components/ui/Button";

export default function CommentsSection({
  announcementId,
  className,
}: {
  announcementId: string;
  className?: string;
}) {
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
      .eq("announcement_id", announcementId)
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
        announcement_id: announcementId,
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

  return (
    <div className={className}>
      <button
        onClick={toggle}
        className="flex items-center gap-1.5 text-xs font-medium text-ink/50 hover:text-brick"
      >
        <MessageCircle className="h-3.5 w-3.5" />
        {comments.length > 0
          ? `${comments.length} comment${comments.length === 1 ? "" : "s"}`
          : "Comment"}
      </button>

      {open && (
        <div className="mt-3 space-y-3 border-t border-ink/10 pt-3">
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
            <p className="text-sm text-ink/40">No comments yet, say something.</p>
          )}

          {user ? (
            <div className="flex gap-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a comment..."
                aria-label="Write a comment"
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
