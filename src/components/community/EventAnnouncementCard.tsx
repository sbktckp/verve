"use client";

import { motion } from "framer-motion";
import { CalendarClock, Coffee, Goal, CircleDot, Target, MapPin } from "lucide-react";
import { formatRunDateLong } from "@/lib/format";
import type { EventMeta } from "@/lib/types";

const sportIcons: Record<string, typeof Goal> = {
  Pickleball: CircleDot,
  Football: Goal,
  Cricket: Target,
};

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
};

export default function EventAnnouncementCard({
  title,
  body,
  meta,
}: {
  title?: string;
  body: string;
  meta: EventMeta;
}) {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-10%" }}
      className="overflow-hidden rounded-2xl border border-brick/20 bg-gradient-to-br from-brick/5 via-white/60 to-cream"
    >
      <motion.div variants={item} className="px-5 pt-5 sm:px-6 sm:pt-6">
        {title && (
          <h3 className="font-display text-xl tracking-tight text-ink sm:text-2xl">
            {title}
          </h3>
        )}
        <p className={`text-sm text-ink/70 ${title ? "mt-1.5" : ""}`}>
          {body}
        </p>
        <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-brick/10 px-3 py-1 text-xs font-semibold text-brick">
          <CalendarClock className="h-3.5 w-3.5" />
          {formatRunDateLong(meta.eventDate)}
        </div>
        {meta.tags && meta.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {meta.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-ink/10 bg-white/70 px-3 py-1 text-xs font-semibold text-ink/70"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </motion.div>

      {/* Route */}
      <motion.div variants={item} className="mt-5 px-5 sm:px-6">
        <div className="relative flex items-center justify-between rounded-xl border border-ink/10 bg-white/70 px-4 py-5 sm:px-6">
          <RoutePoint label="Start" place={meta.startPoint} />

          <div className="relative mx-3 h-px flex-1 overflow-hidden bg-ink/10 sm:mx-6">
            <motion.div
              className="absolute inset-y-0 w-8 bg-gradient-to-r from-transparent via-brick to-transparent"
              animate={{ x: ["-2rem", "100%"] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          </div>

          <RoutePoint label="Finish" place={meta.endPoint} align="right" />
        </div>
      </motion.div>

      {/* Sports */}
      {meta.sports.length > 0 ? (
      <motion.div
        variants={item}
        className={`mt-5 px-5 sm:px-6 ${meta.sponsor ? "" : "pb-5 sm:pb-6"}`}
      >

        <p className="text-xs font-semibold uppercase tracking-widest text-ink/45">
          Then, play any (or all), no rules
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {meta.sports.map((sport) => {
            const Icon = sportIcons[sport] ?? Target;
            return (
              <motion.div
                key={sport}
                variants={item}
                whileHover={{ y: -3, scale: 1.04 }}
                transition={{ type: "spring", stiffness: 300, damping: 15 }}
                className="flex cursor-default items-center gap-1.5 rounded-full border border-brick/30 bg-brick/10 px-3.5 py-1.5 text-xs font-semibold text-brick sm:text-sm"
              >
                <Icon className="h-3.5 w-3.5" />
                {sport}
              </motion.div>
            );
          })}
        </div>
      </motion.div>
      ) : (
        <div className="pb-5 sm:pb-6" />
      )}

      {/* Sponsor */}
      {meta.sponsor && (
        <motion.div
          variants={item}
          className="relative mx-5 mb-5 mt-5 overflow-hidden rounded-xl border border-[#6f4e37]/25 bg-[#6f4e37]/[0.06] p-4 sm:mx-6 sm:mb-6 sm:p-5"
        >
          <motion.div
            className="pointer-events-none absolute inset-0"
            animate={{
              boxShadow: [
                "inset 0 0 0px rgba(111,78,55,0)",
                "inset 0 0 24px rgba(111,78,55,0.12)",
                "inset 0 0 0px rgba(111,78,55,0)",
              ],
            }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />
          <div className="relative flex items-start gap-3">
            <motion.div
              whileHover={{ rotate: -12 }}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#6f4e37]/15 text-[#6f4e37]"
            >
              <Coffee className="h-4.5 w-4.5" />
            </motion.div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wide text-[#6f4e37]">
                {meta.sponsor.tagline}
              </p>
              <p className="mt-0.5 font-semibold text-ink">
                {meta.sponsor.name}
              </p>
              <p className="mt-1 text-sm text-ink/70">{meta.sponsor.detail}</p>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

function RoutePoint({
  label,
  place,
  align = "left",
}: {
  label: string;
  place: string;
  align?: "left" | "right";
}) {
  return (
    <div className={align === "right" ? "text-right" : ""}>
      <div
        className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-ink/40 ${
          align === "right" ? "flex-row-reverse" : ""
        }`}
      >
        <MapPin className="h-3 w-3 text-brick" />
        {label}
      </div>
      <p className="mt-1 max-w-[9rem] text-sm font-semibold text-ink sm:max-w-[11rem]">
        {place}
      </p>
    </div>
  );
}
