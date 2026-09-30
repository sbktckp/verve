// Runs that carry the free-movie-tickets perk. Keyed by run id so the perk
// follows the run, not whichever card is featured.
export const PERK_RUN_IDS = ["verve-turf-social-2"];

export const PERK_MOVIE = "Drishyam: The Conclusion";

export function hasMoviePerk(runId: string): boolean {
  return PERK_RUN_IDS.includes(runId);
}

export const PERK_POSTER = "/perks/drishyam-conclusion.jpg";
