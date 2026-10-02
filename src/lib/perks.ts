// Runs that carry the free-movie-tickets perk. Keyed by run id so the perk
// follows the run, not whichever card is featured.
export const PERK_RUN_IDS = ["verve-turf-social-2"];

export const PERK_MOVIE = "Drishyam: The Conclusion";

export function hasMoviePerk(runId: string): boolean {
  return PERK_RUN_IDS.includes(runId);
}

export const PERK_POSTER = "/perks/drishyam-conclusion.jpg";

// First male / first female finisher per perk run — each wins free movie
// tickets. Keyed by run id, then registration id.
export const PERK_WINNERS: Record<string, Record<string, string>> = {
  "verve-turf-social-2": {
    "d834e2fa-5df1-4b16-9827-91cc83fe72c2": "1st male finisher",
    "e239ee67-a56d-4eef-bb64-b1161f276779": "1st female finisher",
  },
};
