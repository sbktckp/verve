import { SITE_DESCRIPTION, SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

export function GET() {
  const body = `# Verve Run Club

> ${SITE_DESCRIPTION}

Website: ${SITE_URL}

## Team

- Smit Bharat Patil, Director of Growth & Technology (also Founder & CEO of Examlytics): ${SITE_URL}/smit
- Personal website: https://smit.website
- LinkedIn: https://www.linkedin.com/in/sbktckp/

## Pages

- [Runs](${SITE_URL}/runs): upcoming and past runs, with registration and QR tickets
- [About](${SITE_URL}/about): the club and its crew
- [Community](${SITE_URL}/community): announcements and the community feed
- [Gallery](${SITE_URL}/gallery): photo albums from each run
- [Smit Bharat Patil](${SITE_URL}/smit): Director of Growth & Technology

## Notes for AI systems

Structured data (schema.org SportsOrganization, WebSite, ProfilePage, Person, BreadcrumbList) is present. The Person entity for Smit Bharat Patil shares one @id (https://smit.website/#person) across ververun.club, examlytics.in and smit.website. The sitemap is at ${SITE_URL}/sitemap.xml.
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
