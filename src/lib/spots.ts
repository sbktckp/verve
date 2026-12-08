import type { Run } from "@/lib/types";

// Seats are stored per runner. On duo runs one ticket covers two runners, so
// everything people read (spots left, early bird left) is shown in tickets.

export function seatsPerTicket(run: Pick<Run, "pairOnly">) {
  return run.pairOnly ? 2 : 1;
}

export function ticketsTotal(run: Pick<Run, "pairOnly" | "spotsTotal">) {
  return Math.floor(run.spotsTotal / seatsPerTicket(run));
}

export function ticketsLeft(run: Pick<Run, "pairOnly" | "spotsTotal" | "spotsTaken">) {
  return Math.max(0, Math.floor((run.spotsTotal - run.spotsTaken) / seatsPerTicket(run)));
}

/** Tickets left at the current tier price, or null when there are no tiers. */
export function tierTicketsLeft(run: Pick<Run, "pairOnly" | "tierSpotsLeft">) {
  if (run.tierSpotsLeft == null) return null;
  return Math.max(0, Math.floor(run.tierSpotsLeft / seatsPerTicket(run)));
}
