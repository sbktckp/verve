"use client";

import { useSyncExternalStore } from "react";

// Small localStorage-backed stores for the festive extras. Every write fires
// a window event so all mounted components (nav dock, snowfall, gifts)
// update together, and other tabs follow via the native "storage" event.

const EVENT = "verve-festive";
const YEAR = 2026;
const SNOW_KEY = "verve-snow";
const GIFTS_KEY = `verve-gifts-${YEAR}`;

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode: keep going in memory only */
  }
  window.dispatchEvent(new Event(EVENT));
}

// ── Snow ────────────────────────────────────────────────────────────────
export function useSnowOn() {
  return useSyncExternalStore(
    subscribe,
    () => read(SNOW_KEY) !== "off",
    () => true
  );
}
export function setSnowOn(on: boolean) {
  write(SNOW_KEY, on ? "on" : "off");
}

/** Ask the snowfall for a short blizzard (the "shake the snow globe" button). */
export function blizzard() {
  window.dispatchEvent(new Event("verve-blizzard"));
}

// ── Gift hunt ───────────────────────────────────────────────────────────
// One present hidden on each main page. Hints point to the next one.
export const GIFTS = [
  { id: "home", page: "/", where: "Home", note: "Every pace is welcome here. That was gift one.", hint: "The next one is waiting where runs get booked." },
  { id: "runs", page: "/runs", where: "Runs", note: "You found the runner's gift: an early start beats a fast one.", hint: "Check where the pack logs every km." },
  { id: "community", page: "/community", where: "Community", note: "The pack has run a lot of km together. You're part of that.", hint: "Look through the photos next." },
  { id: "gallery", page: "/gallery", where: "Gallery", note: "Every photo here was somebody's first run once.", hint: "Last one: go meet the crew." },
  { id: "about", page: "/about", where: "About", note: "The crew says thank you for being here this season.", hint: "That's all of them. Check your gifts!" },
] as const;
export type GiftId = (typeof GIFTS)[number]["id"];

function readGifts(): string {
  return read(GIFTS_KEY) ?? "";
}

/** Comma-joined ids found so far (a string keeps useSyncExternalStore stable). */
export function useFoundGifts(): GiftId[] {
  const raw = useSyncExternalStore(subscribe, readGifts, () => "");
  return raw ? (raw.split(",") as GiftId[]) : [];
}

/** Marks a gift found; returns the new total (unchanged if already found). */
export function findGift(id: GiftId): number {
  const found = new Set(readGifts().split(",").filter(Boolean));
  found.add(id);
  write(GIFTS_KEY, [...found].join(","));
  return found.size;
}
