export type TeamMember = {
  slug: string;
  name: string;
  role: string;
  photo: string;
  // External Instagram URL, or an on-site path for the team member whose
  // card links to their own page.
  href: string;
  handle: string;
  internal?: boolean;
  // Extra on-site page linked from the card back, alongside Instagram.
  pageHref?: string;
};

export const team: TeamMember[] = [
  {
    slug: "aditi",
    name: "Aditi Bindal",
    role: "Founder",
    photo: "/team/aditi-v2.webp",
    href: "https://www.instagram.com/aditi.bindall/",
    handle: "@aditi.bindall",
  },
  {
    slug: "yuvakshi",
    name: "Yuvakshi Jyala",
    role: "Head of Marketing",
    photo: "/team/yuvakshi.webp",
    href: "https://www.instagram.com/yuvxshi_25/",
    handle: "@yuvxshi_25",
  },
  {
    slug: "smit",
    name: "Smit Bharat Patil",
    role: "Director of Growth & Technology",
    photo: "/team/smit-portrait.webp",
    href: "https://www.instagram.com/sbktckp/",
    handle: "@sbktckp",
    pageHref: "/smit",
  },
  {
    slug: "shayan",
    name: "Shayan Iqbal Ansari",
    role: "Head of Operations",
    photo: "/team/shayan.webp",
    href: "https://www.instagram.com/shayan_iqball/",
    handle: "@shayan_iqball",
  },
  {
    slug: "arnav",
    name: "Arnav Chaudhary",
    role: "Head of Sales",
    photo: "/team/arnav.webp",
    href: "https://www.instagram.com/arnav.choudhary_7/",
    handle: "@arnav.choudhary_7",
  },
  {
    slug: "niharika",
    name: "Niharika Singh",
    role: "Head of Creatives",
    photo: "/team/niharika.webp",
    href: "https://www.instagram.com/niharikaaa_a/",
    handle: "@niharikaaa_a",
  },
];

export type CrewMember = {
  name: string;
  role: string;
  duties: string;
  // Instagram handle without the @; card shows "coming soon" until set.
  instagram?: string;
  photo?: string;
};

export type Department = {
  key: string;
  name: string;
  tagline: string;
  // slug of the lead in `team`
  lead: string;
  crew: CrewMember[];
  tags?: string[];
  // Optional sub-team whose lead is also in `team`.
  subTeam?: { name: string; lead: string; crew: CrewMember[] };
};

export const departments: Department[] = [
  {
    key: "marketing",
    name: "Marketing",
    tagline: "Gets Verve seen, shared and talked about.",
    lead: "yuvakshi",
    crew: [],
    tags: ["Brand & social", "Campaigns & promotion", "Creatives (below)"],
    subTeam: {
      name: "Creatives",
      lead: "niharika",
      crew: [
        { name: "Aadya Patel", role: "Media Team", duties: "Photo & video for runs and events", instagram: "_aadya.21", photo: "/team/aadya.webp" },
        { name: "Bhoomika Nilamwar", role: "Media Team", duties: "Photo & video for runs and events", instagram: "bhoomikanilamwar", photo: "/team/bhoomika.webp" },
      ],
    },
  },
  {
    key: "operations",
    name: "Operations",
    tagline: "Makes every run actually happen.",
    lead: "shayan",
    crew: [
      { name: "Soumik", role: "Inventory", duties: "Inventory handling" },
      { name: "Rajat Gupta", role: "Planning Coordinator", duties: "Planning coordination & expenses handling", instagram: "rajatgupta8845", photo: "/team/rajat.webp" },
    ],
  },
  {
    key: "sales",
    name: "Sales",
    tagline: "Brings in sponsors, partners and clients.",
    lead: "arnav",
    crew: [
      { name: "Ojas Dwivedi", role: "Sponsorship", duties: "Sponsorship & proposals", instagram: "ojascallingojas", photo: "/team/ojas.webp" },
      { name: "Ronit", role: "Lead Generation", duties: "Lead generation & outreach", instagram: "rdc_ronit06", photo: "/team/ronit.webp" },
      { name: "Indraneel", role: "Client Relations", duties: "Client relations & outreach" },
    ],
  },
  {
    key: "growth",
    name: "Growth & Tech",
    tagline: "Builds the platform and grows the community.",
    lead: "smit",
    crew: [],
    tags: ["Digital infrastructure", "Business strategy & consultancy", "Community growth", "Data & analytics"],
  },
];
