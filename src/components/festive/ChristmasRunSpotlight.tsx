import { getRuns } from "@/lib/supabase/queries";
import { isUpcomingRun } from "@/lib/mappers";
import { isChristmasRun } from "@/lib/christmasRun";
import ChristmasFeaturedCard from "./ChristmasFeaturedCard";

/** Homepage spotlight for the Christmas run, right under the hero. */
export default async function ChristmasRunSpotlight() {
  const run = (await getRuns()).find(
    (r) =>
      isChristmasRun(r) &&
      isUpcomingRun(r.date, r.startsAt) &&
      !r.registrationClosed &&
      r.spotsTotal - r.spotsTaken >= 2
  );
  if (!run) return null;
  return (
    <section className="px-4 pt-8 sm:px-8 sm:pt-10">
      <div className="mx-auto max-w-6xl">
        <ChristmasFeaturedCard run={run} />
      </div>
    </section>
  );
}
