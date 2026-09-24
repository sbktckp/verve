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
};

export const team: TeamMember[] = [
  {
    slug: "aditi",
    name: "Aditi Bindal",
    role: "Founder",
    photo: "/team/aditi.webp",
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
    href: "/smit",
    handle: "ververun.club/smit",
    internal: true,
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
