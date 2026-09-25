// Type-ahead matching for the admin check-in box: find a runner by part of
// their bib number or part of their name. Email is deliberately not searched.

export type SearchableRunner = {
  id: string;
  bib_number: string;
  name: string;
};

const MAX_SUGGESTIONS = 8;

// "V-1234" and "1234" should be interchangeable when typing.
function bibDigits(bib: string) {
  return bib.toLowerCase().replace(/^v-?/, "");
}

export function searchRunners<T extends SearchableRunner>(
  runners: T[],
  query: string
): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const qBib = bibDigits(q);
  const isBibQuery = /^v-?\d*$/.test(q) || /^\d+$/.test(q);

  const scored: { runner: T; score: number }[] = [];
  for (const runner of runners) {
    let score = -1;

    if (isBibQuery && qBib) {
      const digits = bibDigits(runner.bib_number);
      if (digits === qBib) score = 0;
      else if (digits.startsWith(qBib)) score = 1;
      else if (digits.includes(qBib)) score = 2;
    } else if (!isBibQuery) {
      const name = runner.name.toLowerCase();
      const tokens = q.split(/\s+/).filter(Boolean);
      if (tokens.every((t) => name.includes(t))) {
        const words = name.split(/\s+/);
        if (name.startsWith(q)) score = 3;
        else if (tokens.every((t) => words.some((w) => w.startsWith(t)))) score = 4;
        else score = 5;
      }
    }

    if (score >= 0) scored.push({ runner, score });
  }

  return scored
    .sort(
      (a, b) =>
        a.score - b.score ||
        a.runner.name.localeCompare(b.runner.name) ||
        a.runner.bib_number.localeCompare(b.runner.bib_number)
    )
    .slice(0, MAX_SUGGESTIONS)
    .map((s) => s.runner);
}

export function isExactBib(runners: SearchableRunner[], input: string) {
  const q = input.trim().toLowerCase();
  return !!q && runners.some((r) => r.bib_number.toLowerCase() === q);
}
