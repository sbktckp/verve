import { notFound } from "next/navigation";
import type { Metadata } from "next";
import RunDetail from "@/components/runs/RunDetail";
import { getRun, getRunResults } from "@/lib/supabase/queries";
import { SITE_NAME, SITE_URL, jsonLdString, pageMetadata } from "@/lib/seo";
import type { Run } from "@/lib/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const run = await getRun(id);
  if (!run) return { robots: { index: false } };
  return pageMetadata({
    path: `/runs/${run.id}`,
    image: null,
    title: run.title,
    description: run.description,
  });
}

function runJsonLd(run: Run) {
  const url = `${SITE_URL}/runs/${run.id}`;
  const open = !run.registrationClosed && run.spotsTaken < run.spotsTotal;
  // Mystery-drop runs keep their venue secret until it's announced.
  const tba = run.location.toLowerCase().includes("announced soon");
  return {
    "@context": "https://schema.org",
    // No date yet: leave the event out rather than publish a placeholder.
    "@graph": [
      run.dateTba ? null : {
        "@type": "SportsEvent",
        "@id": `${url}#event`,
        name: run.title,
        description: run.description,
        url,
        sport: "Running",
        startDate: run.startsAt ?? run.date,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        image: `${url}/opengraph-image`,
        location: {
          "@type": "Place",
          name: tba ? "Bhubaneswar (venue to be announced)" : run.location,
          address: tba
            ? { "@type": "PostalAddress", addressLocality: "Bhubaneswar", addressRegion: "Odisha", addressCountry: "IN" }
            : run.location,
          ...(run.startLat != null && run.startLng != null
            ? {
                geo: {
                  "@type": "GeoCoordinates",
                  latitude: run.startLat,
                  longitude: run.startLng,
                },
              }
            : {}),
        },
        organizer: {
          "@type": "SportsOrganization",
          name: SITE_NAME,
          url: SITE_URL,
        },
        ...(run.uncapped ? {} : { maximumAttendeeCapacity: run.spotsTotal }),
        offers: {
          "@type": "Offer",
          url,
          price: run.feeInr,
          priceCurrency: "INR",
          availability: open
            ? "https://schema.org/InStock"
            : "https://schema.org/SoldOut",
          ...(run.registrationOpensAt
            ? { validFrom: run.registrationOpensAt }
            : {}),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Runs", item: `${SITE_URL}/runs` },
          { "@type": "ListItem", position: 3, name: run.title, item: url },
        ],
      },
    ].filter(Boolean),
  };
}

export default async function RunDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const run = await getRun(id);
  if (!run) notFound();

  const results = await getRunResults(run.id);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(runJsonLd(run)) }}
      />
      <RunDetail run={run} results={results} />
    </>
  );
}
