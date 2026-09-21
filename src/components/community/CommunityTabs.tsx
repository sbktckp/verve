"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import ComingSoon from "@/components/ui/ComingSoon";
import AnnouncementCard from "@/components/community/AnnouncementCard";
import LeaderboardList from "@/components/community/LeaderboardList";
import DirectoryList from "@/components/community/DirectoryList";
import Button from "@/components/ui/Button";
import { useAuth } from "@/lib/store";
import { createClient } from "@/lib/supabase/client";
import { ADMIN_EMAILS } from "@/lib/admin";
import type {
  Announcement,
  DirectoryEntry,
  LeaderboardEntry,
} from "@/lib/types";

type Tab = "announcements" | "leaderboard" | "directory" | "gallery";

const tabs: { id: Tab; label: string }[] = [
  { id: "announcements", label: "Feed" },
  { id: "leaderboard", label: "Leaders" },
  { id: "directory", label: "Directory" },
  { id: "gallery", label: "Gallery" },
];

export default function CommunityTabs({
  initialAnnouncements,
  leaderboard,
  directory,
}: {
  initialAnnouncements: Announcement[];
  leaderboard: LeaderboardEntry[];
  directory: DirectoryEntry[];
}) {
  const [tab, setTab] = useState<Tab>("announcements");
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [composerOpen, setComposerOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const { user } = useAuth();
  const isAdmin = !!user && ADMIN_EMAILS.includes(user.email);

  async function post() {
    if (!draft.trim() || !user) return;
    const supabase = createClient();
    const { data, error } = await supabase
      .from("announcements")
      .insert({ title: draft.trim(), body: "Posted from the Community tab.", author: user.name })
      .select("id, title, body, author, pinned, created_at")
      .single();
    if (error || !data) return;
    const entry: Announcement = {
      id: data.id,
      title: data.title,
      body: data.body,
      date: data.created_at.slice(0, 10),
      author: data.author,
      pinned: data.pinned,
    };
    setAnnouncements((prev) => [entry, ...prev]);
    setDraft("");
    setComposerOpen(false);
  }

  return (
    <>
      <div className="mt-6 grid grid-cols-4 gap-1 rounded-full bg-ink/5 p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="relative rounded-full px-1 py-2 text-center text-[10px] font-semibold uppercase tracking-normal sm:px-4 sm:text-sm sm:tracking-wide"
          >
            {tab === t.id && (
              <motion.div
                layoutId="community-tab"
                className="absolute inset-0 rounded-full bg-brick"
                transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
              />
            )}
            <span
              className={`relative z-10 ${tab === t.id ? "text-cream" : "text-ink/60"}`}
            >
              {t.label}
            </span>
          </button>
        ))}
      </div>

      <div key={tab} className="tab-in mt-8">
        {tab === "announcements" && (
          <>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs uppercase tracking-widest text-ink/45">
                Community feed
              </p>
              {isAdmin && (
                <Button
                  variant="outline-brick"
                  size="md"
                  onClick={() => setComposerOpen((v) => !v)}
                >
                  <Plus className="h-4 w-4" /> Post
                </Button>
              )}
            </div>

            {composerOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mb-4 overflow-hidden rounded-2xl border border-ink/10 bg-white/60 p-4"
              >
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="What's the announcement?"
                  rows={2}
                  className="w-full resize-none rounded-lg border border-ink/10 bg-cream p-3 text-sm text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-brick/30"
                />
                <div className="mt-2 flex justify-end">
                  <Button variant="brick" size="md" onClick={post}>
                    Publish
                  </Button>
                </div>
              </motion.div>
            )}

            <div className="space-y-3">
              {announcements.map((a, i) => (
                <Reveal key={a.id} delay={Math.min(i * 0.05, 0.25)}>
                  <AnnouncementCard a={a} />
                </Reveal>
              ))}
              {announcements.length === 0 && (
                <p className="text-center text-sm text-ink/50">
                  No announcements yet.
                </p>
              )}
            </div>
          </>
        )}

        {tab === "leaderboard" && (
          <>
            <p className="mb-4 text-xs uppercase tracking-widest text-ink/45">
              Ranked by distance logged via Strava
            </p>
            <LeaderboardList entries={leaderboard} />
          </>
        )}

        {tab === "directory" && <DirectoryList entries={directory} />}

        {tab === "gallery" && (
          <ComingSoon
            title="Gallery"
            description="Race-day photos and finish-line moments will live here soon."
          />
        )}
      </div>
    </>
  );
}
