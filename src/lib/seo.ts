import type { Metadata } from "next";

export const SITE_URL = "https://ververun.club";
export const SITE_NAME = "Verve Run Club";
export const SITE_DESCRIPTION =
  "Verve Run Club is one of East India's leading running communities, based in Bhubaneswar. Join structured training runs, track your stats, and race with the pack.";

// Serialise for a <script type="application/ld+json"> tag. "<" is escaped so
// user-controlled strings (e.g. a run description) cannot close the tag.
export function jsonLdString(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

// Per-page metadata that keeps canonical, Open Graph and Twitter in sync.
// Images come from the route's opengraph-image file, so none are set here.
export function pageMetadata({
  path,
  title,
  description,
  absoluteTitle = false,
  type = "website",
  image = "/opengraph-image",
}: {
  path: string;
  title: string;
  description: string;
  absoluteTitle?: boolean;
  type?: "website" | "article";
  // Pages with their own opengraph-image file pass null so it is not shadowed.
  image?: string | null;
}): Metadata {
  const url = `${SITE_URL}${path}`;
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type,
      url,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      locale: "en_IN",
      ...(image ? { images: [{ url: image, width: 1200, height: 630, alt: SITE_NAME }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export const NO_INDEX: Metadata = {
  robots: { index: false, follow: false },
};
