import type {
  Announcement,
  AttendanceEntry,
  LeaderboardEntry,
  Run,
  StravaActivity,
  Ticket,
} from "./types";

export const runs: Run[] = [
  {
    id: "sunrise-5k",
    title: "Sunrise 5K",
    date: "2026-09-07",
    time: "6:00 AM",
    location: "Campus Gate 3 → Riverside Loop",
    distanceKm: 5,
    feeInr: 0,
    spotsTotal: 60,
    spotsTaken: 47,
    description:
      "An easy-paced group 5K to start the week right. All paces welcome — we regroup every kilometer. Free for everyone, RSVP required so we know how many bibs to print.",
    pace: "Conversational",
    image: "sunrise",
  },
  {
    id: "night-tempo-10k",
    title: "Night Tempo 10K",
    date: "2026-09-12",
    time: "7:30 PM",
    location: "Sports Complex Track",
    distanceKm: 10,
    feeInr: 149,
    spotsTotal: 40,
    spotsTaken: 31,
    description:
      "A structured tempo session under lights, capped at 40 runners for pacing groups. Includes a finisher tee and electrolyte stand. Fee covers logistics and the tee.",
    pace: "Tempo",
    image: "night",
  },
  {
    id: "trail-half",
    title: "Verve Trail Half",
    date: "2026-09-20",
    time: "5:30 AM",
    location: "Ridge Trailhead, Hillview",
    distanceKm: 21.1,
    feeInr: 499,
    spotsTotal: 100,
    spotsTaken: 61,
    description:
      "Our flagship half marathon on hill trails. Aid stations every 5K, medal at the finish, breakfast included. This is the big one — bring your A-game.",
    pace: "Race pace",
    image: "trail",
  },
  {
    id: "recovery-jog",
    title: "Recovery Jog + Stretch",
    date: "2026-09-25",
    time: "6:15 AM",
    location: "Botanical Gardens Entrance",
    distanceKm: 3,
    feeInr: 0,
    spotsTotal: 50,
    spotsTaken: 12,
    description:
      "Light recovery jog followed by a 20-minute guided mobility session. Great for newcomers. Free, just show up.",
    pace: "Easy",
    image: "park",
  },
  {
    id: "monsoon-miler",
    title: "Monsoon Miler 8K",
    date: "2026-08-16",
    time: "6:00 AM",
    location: "Lakeside Promenade",
    distanceKm: 8,
    feeInr: 99,
    spotsTotal: 45,
    spotsTaken: 45,
    description:
      "A wet-weather 8K along the lake — completed. Thanks to everyone who braved the rain with us.",
    pace: "Tempo",
    image: "lake",
  },
  {
    id: "founders-run",
    title: "Founder's Day 5K",
    date: "2026-07-28",
    time: "6:30 AM",
    location: "Main Quad",
    distanceKm: 5,
    feeInr: 0,
    spotsTotal: 80,
    spotsTaken: 80,
    description:
      "Our club anniversary run through campus — completed. Photos are up in the Gallery (coming soon).",
    pace: "Social",
    image: "quad",
  },
];

export const upcomingRuns = () =>
  runs
    .filter((r) => new Date(r.date) >= new Date("2026-09-03"))
    .sort((a, b) => a.date.localeCompare(b.date));

export const pastRuns = () =>
  runs
    .filter((r) => new Date(r.date) < new Date("2026-09-03"))
    .sort((a, b) => b.date.localeCompare(a.date));

export const announcements: Announcement[] = [
  {
    id: "a1",
    title: "New bib design for the Trail Half",
    body: "We just finalized bib numbers for the Verve Trail Half on Sep 20. Pick yours up at the pre-race check-in table, or grab your digital ticket from the Runs tab.",
    date: "2026-09-02",
    author: "Verve Admin",
    pinned: true,
  },
  {
    id: "a2",
    title: "Strava club leaderboard is live",
    body: "Connect your Strava from your Profile to show up on the September mileage leaderboard. Top 3 get a Verve singlet.",
    date: "2026-08-30",
    author: "Verve Admin",
  },
  {
    id: "a3",
    title: "Gear pickup for Night Tempo 10K",
    body: "Finisher tees for the Sep 12 Night Tempo are in. Swing by the club room between 5–7 PM this week to collect yours.",
    date: "2026-08-27",
    author: "Verve Admin",
  },
  {
    id: "a4",
    title: "Thank you, Founder's Day crew",
    body: "80 runners, one very warm quad, and a lot of good energy. Thanks for making our anniversary run one to remember.",
    date: "2026-07-29",
    author: "Verve Admin",
  },
];

export const tickets: Ticket[] = [
  {
    id: "tk-1",
    runId: "sunrise-5k",
    runnerName: "You",
    bibNumber: "V-0472",
    status: "confirmed",
  },
  {
    id: "tk-2",
    runId: "trail-half",
    runnerName: "You",
    bibNumber: "V-0118",
    status: "confirmed",
  },
];

export const stravaActivities: StravaActivity[] = [
  {
    id: "s1",
    name: "Morning Run",
    date: "2026-09-01",
    distanceKm: 8.2,
    durationMin: 44,
    paceMinKm: "5:22",
    elevationM: 62,
  },
  {
    id: "s2",
    name: "Easy Recovery",
    date: "2026-08-29",
    distanceKm: 4.1,
    durationMin: 26,
    paceMinKm: "6:20",
    elevationM: 18,
  },
  {
    id: "s3",
    name: "Tempo Intervals",
    date: "2026-08-27",
    distanceKm: 10.5,
    durationMin: 51,
    paceMinKm: "4:51",
    elevationM: 90,
  },
  {
    id: "s4",
    name: "Long Sunday",
    date: "2026-08-24",
    distanceKm: 16,
    durationMin: 92,
    paceMinKm: "5:45",
    elevationM: 210,
  },
];

export const monthlyStats = {
  totalKm: 138.6,
  totalRuns: 14,
  avgPace: "5:34",
  longestKm: 16,
};

// One attended run per week keeps a running weekly streak; the two oldest
// entries sit before a gap so lifetime attendance > current streak.
export const attendanceLog: AttendanceEntry[] = [
  { date: "2026-06-30", runTitle: "Tuesday Track Session" },
  { date: "2026-07-14", runTitle: "Sunrise 5K" },
  { date: "2026-07-28", runTitle: "Founder's Day 5K" },
  { date: "2026-08-04", runTitle: "Tuesday Track Session" },
  { date: "2026-08-11", runTitle: "Tuesday Track Session" },
  { date: "2026-08-16", runTitle: "Monsoon Miler 8K" },
  { date: "2026-08-25", runTitle: "Tempo Tuesday" },
  { date: "2026-09-01", runTitle: "Sunrise 5K" },
];

export const leaderboard: LeaderboardEntry[] = [
  { id: "l1", name: "Priya Nair", initials: "PN", totalKm: 172.4, runsAttended: 16 },
  { id: "l2", name: "Rohan Mehta", initials: "RM", totalKm: 165.1, runsAttended: 15 },
  { id: "l3", name: "Aisha Khan", initials: "AK", totalKm: 151.8, runsAttended: 14 },
  { id: "you", name: "You", initials: "AR", totalKm: 138.6, runsAttended: 14, isYou: true },
  { id: "l4", name: "Dev Patel", initials: "DP", totalKm: 129.3, runsAttended: 12 },
  { id: "l5", name: "Sara Iyer", initials: "SI", totalKm: 118.7, runsAttended: 11 },
  { id: "l6", name: "Karan Shah", initials: "KS", totalKm: 104.2, runsAttended: 10 },
  { id: "l7", name: "Meera Joshi", initials: "MJ", totalKm: 96.5, runsAttended: 9 },
  { id: "l8", name: "Arjun Rao", initials: "AJ", totalKm: 88.9, runsAttended: 8 },
  { id: "l9", name: "Zoya Ahmed", initials: "ZA", totalKm: 74.3, runsAttended: 7 },
];
