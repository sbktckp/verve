// Runs raising money for a cause: the fee is the minimum, and a runner can add
// more at checkout. Everything paid is recorded as the ticket's amount.
const DONATION_RUN_IDS = ["run-for-their-run"];

export const MAX_EXTRA_INR = 10000;

export function isDonationRun(runId: string): boolean {
  return DONATION_RUN_IDS.includes(runId);
}
