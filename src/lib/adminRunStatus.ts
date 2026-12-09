import { isRegistrationClosed } from "@/lib/mappers";

export type RunStatus = "Draft" | "Open" | "Sold out" | "Closed" | "Opens soon" | "Private";

// One plain-English status for the admin lists.
export function runStatus(r: {
  date: string;
  startedAt: string | null;
  startsAt: string | null;
  opensAt: string | null;
  spotsTotal: number;
  spotsTaken: number;
  privateTo: string | null;
}): RunStatus {
  if (isRegistrationClosed(r.date, r.startedAt, r.startsAt)) return "Closed";
  if (r.privateTo) return "Private";
  if (r.opensAt && new Date(r.opensAt).getTime() > Date.now()) return "Opens soon";
  if (r.spotsTaken >= r.spotsTotal) return "Sold out";
  return "Open";
}
