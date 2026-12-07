export type Run = {
  id: string;
  title: string;
  date: string; // ISO date
  time: string; // e.g. "6:00 AM"
  location: string;
  startLat: number | null; // start point for the maps buttons
  startLng: number | null;
  startLabel: string | null; // short name for the start pin, e.g. "Campus 25"
  endLat: number | null; // second pin for runs that end somewhere else
  endLng: number | null;
  endLabel: string | null;
  distanceKm: number;
  feeInr: number; // 0 = free
  originalFeeInr: number | null; // old price to strike through when free
  // Set while the current price is about to step up, e.g. early bird
  // closing soon; null once there's no further hike coming.
  priceHike: { nextFee: number; regularFee: number; spotsLeft: number } | null;
  // Seats left at the price on offer right now, in every tier (null if the
  // run has no tiers). Drives "Only N left at ₹X".
  tierSpotsLeft: number | null;
  earlyBird: boolean; // lowest tier is the one on offer
  secondWind: boolean; // the middle price tier is live
  spotsTotal: number;
  uncapped: boolean; // no real seat limit: never show a seat count
  registrationClosesAt: string | null; // ISO timestamp; drives the closing countdown
  spotsTaken: number;
  description: string;
  pace: string;
  image: string; // gradient key, used to pick a themed placeholder
  moreInfoUrl: string | null;
  registrationClosed: boolean; // run has started or its date has passed
  registrationOpensAt: string | null; // ISO timestamp; null = open now
  startsAt: string | null; // ISO timestamp of flag-off; drives the run-starts-in timer
  collaborator: string | null; // partner org, shown as "in collaboration with"
  requiresDetails: boolean; // registration asks for name, roll no., phone, hostel
  pairOnly: boolean; // duo tickets: one payment registers the runner + a plus-one
  dateTba: boolean; // date not set yet: `date` is a placeholder, never show it
};

export type EventMeta = {
  eventDate: string; // ISO date
  runId?: string; // run this post is about; drives the "View run" button
  startPoint: string;
  endPoint: string;
  sports: string[];
  tags?: string[]; // highlight chips, e.g. time and price
  sponsor?: {
    name: string;
    tagline: string;
    detail: string;
  };
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  date: string;
  author: string;
  pinned?: boolean;
  kind?: "standard" | "event";
  meta?: EventMeta | null;
  slug?: string | null;
};

export type Comment = {
  id: string;
  announcementId: string;
  author: string;
  body: string;
  date: string;
};

export type Ticket = {
  id: string;
  runId: string;
  runnerName: string;
  bibNumber: string;
  status: "confirmed" | "pending";
};

export type StravaActivity = {
  id: string;
  name: string;
  date: string;
  distanceKm: number;
  durationMin: number;
  paceMinKm: string;
  elevationM: number;
};

export type AttendanceEntry = {
  date: string; // ISO date
  runTitle: string;
};

export type LeaderboardEntry = {
  id: string;
  name: string;
  initials: string;
  totalKm: number;
  runsAttended: number;
  // average pace over timed runs, seconds per km; null if never timed
  paceSecPerKm: number | null;
  avatarUrl: string | null;
  isYou?: boolean;
};

export type RunResult = {
  id: string;
  name: string;
  initials: string;
  avatarUrl: string | null;
  distanceKm: number;
  // null = checked in at the turf but did not run
  elapsedSeconds: number | null;
};

// One day of community mileage for the "last 30 days" chart. Event runs are
// collapsed into a single item (label = run title) so a day never lists every
// participant; solo activities are one item per runner.
export type DayKmItem = {
  label: string;
  km: number;
  kind: "run" | "runner";
  runners: number; // 1 for a solo activity
};

export type DayKm = {
  date: string; // ISO date
  km: number;
  items: DayKmItem[]; // biggest first, capped
  moreItems: number; // items dropped by the cap
};
