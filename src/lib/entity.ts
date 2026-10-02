// Single source of truth for Smit Bharat Patil's schema.org entity.
//
// The same file lives in the portfolio, verve and examlytics repos so every site
// describes one Person with one @id, the same role titles, and the same sameAs
// profiles. Keep the three copies identical. The canonical entity is the one on
// https://smit.website.

export const PERSON_ID = "https://smit.website/#person";
export const PERSON_NAME = "Smit Bharat Patil";

/** Profiles that are verifiably his. The first-party /smit pages cross-link each other. */
export const PERSON_SAME_AS = [
  "https://smit.website",
  "https://examlytics.in/smit",
  "https://ververun.club/smit",
  "https://www.linkedin.com/in/sbktckp/",
  "https://github.com/sbktckp",
  "https://x.com/sbktckp",
  "https://www.instagram.com/sbktckp",
  "https://www.threads.com/@sbktckp",
  "https://www.facebook.com/people/Smit-Bharat-Patil/pfbid02CQ7PmKvRzQCqQsjmg2J6QRC6mLPYaGwt1gNeLECacfqVTdZFtApDWatdAuYDAmKZl/",
];

export const ORGS = {
  examlytics: {
    "@type": "Organization",
    "@id": "https://examlytics.in/#organization",
    name: "Examlytics",
    url: "https://examlytics.in",
  },
  verve: {
    "@type": "SportsOrganization",
    "@id": "https://ververun.club#organization",
    name: "Verve Run Club",
    url: "https://ververun.club",
  },
  nexelite: {
    "@type": "Organization",
    "@id": "https://nexelite.media/#organization",
    name: "NEXelite Media",
    url: "https://nexelite.media",
  },
  kronicle: {
    "@type": "Organization",
    "@id": "https://www.instagram.com/kronicle_official/#organization",
    name: "Kronicle DebSoc",
    url: "https://www.instagram.com/kronicle_official/",
    sameAs: ["https://www.instagram.com/kronicle_official/"],
  },
  kamakshi: {
    "@type": "Organization",
    "@id": "https://www.instagram.com/kamakshi.heforshe.kiit/#organization",
    name: "Kamakshi & HeForShe",
    url: "https://www.instagram.com/kamakshi.heforshe.kiit/",
    sameAs: ["https://www.instagram.com/kamakshi.heforshe.kiit/"],
  },
} as const;

/** Current roles, in priority order: Founder & CEO at Examlytics first. */
export const CURRENT_ROLES = [
  { roleName: "Founder & CEO", org: ORGS.examlytics, startDate: "2026-07" },
  { roleName: "Director of Growth & Technology", org: ORGS.verve, startDate: "2026-09" },
  { roleName: "Full Stack Engineer", org: ORGS.nexelite, startDate: "2026-07" },
  { roleName: "Tech Lead", org: ORGS.kronicle, startDate: "2026-10" },
  { roleName: "Tech Lead", org: ORGS.kamakshi, startDate: "2026-10" },
] as const;

export const JOB_TITLES = CURRENT_ROLES.map((r) => `${r.roleName}, ${r.org.name}`);

export const WORKS_FOR = CURRENT_ROLES.map((r) => r.org);

/** schema.org OrganizationRole entries carry the role title and start date for each membership. */
export const MEMBER_OF = CURRENT_ROLES.map((r) => ({
  "@type": "OrganizationRole",
  roleName: r.roleName,
  startDate: r.startDate,
  memberOf: r.org,
}));

export const ALUMNI_OF = [
  { "@type": "CollegeOrUniversity", name: "Kalinga Institute of Industrial Technology", alternateName: "KIIT" },
  { "@type": "CollegeOrUniversity", name: "IIT Madras" },
];

/** The fields every site's Person node shares. Pages spread this and add page-specific fields. */
export const sharedPerson = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: PERSON_NAME,
  alternateName: ["Smit Patil"],
  givenName: "Smit",
  familyName: "Patil",
  jobTitle: JOB_TITLES,
  worksFor: WORKS_FOR,
  memberOf: MEMBER_OF,
  alumniOf: ALUMNI_OF,
  sameAs: PERSON_SAME_AS,
  nationality: { "@type": "Country", name: "India" },
};
