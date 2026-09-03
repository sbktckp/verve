"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import ComingSoon from "@/components/ui/ComingSoon";
import AnnouncementCard from "@/components/community/AnnouncementCard";
import LeaderboardList from "@/components/community/LeaderboardList";
import Button from "@/components/ui/Button";
import { announcements as seedAnnouncements } from "@/lib/mock-data";
import type { Announcement } from "@/lib/types";

type Tab = "announcements" | "leaderboard" | "directory" | "gallery";

const tabs: { id: Tab; label: string }[] = [
  { id: "announcements", label: "Feed" },
  { id: "leaderboard", label: "Leaders" },
  { id: "directory", label: "Directory" },
  { id: "gallery", label: "Gallery" },
];

export default function CommunityPage() {
  const [tab, setTab] = useState<Tab>("announcements");
  const [announcements, setAnnouncements] = useState<Announcement[]>(seedAnnouncements);
  const [composerOpen, setComposerOpen] = useState(false);
  const [draft, setDraft] = useState("");

  function post() {
    if (!draft.trim()) return;
    const entry: Announcement = {
      id: `local-${Date.now()}`,
      title: draft.trim(),
      body: "Posted from the Community tab.",
      date: new Date().toISOString().slice(0, 10),
      author: "Verve Admin",
    };
    setAnnouncements((prev) => [entry, ...prev]);
    setDraft("");
    setComposerOpen(false);
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:px-8 sm:py-14">
      <Reveal>
        <span className="text-xs font-bold uppercase tracking-widest text-brick">
          Verve
        </span>
        <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
          Community
        </h1>
      </Reveal>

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

      <div className="mt-8">
        {tab === "announcements" && (
          <>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs uppercase tracking-widest text-ink/45">
                Admin-postable feed
              </p>
              <Button
                variant="outline-brick"
                size="md"
                onClick={() => setComposerOpen((v) => !v)}
              >
                <Plus className="h-4 w-4" /> Post
              </Button>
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
            </div>
          </>
        )}

        {tab === "leaderboard" && (
          <>
            <p className="mb-4 text-xs uppercase tracking-widest text-ink/45">
              September · ranked by distance
            </p>
            <LeaderboardList />
          </>
        )}

        {tab === "directory" && (
          <ComingSoon
            title="Run Directory"
            description="A searchable directory of club members and their favorite routes is on the way."
          />
        )}

        {tab === "gallery" && (
          <ComingSoon
            title="Gallery"
            description="Race-day photos and finish-line moments will live here soon."
          />
        )}
      </div>
    </div>
  );
}
