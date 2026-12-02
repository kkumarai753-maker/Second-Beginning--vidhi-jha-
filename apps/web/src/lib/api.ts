import { cache } from "react";
import { mergeContent, mergeLayout, mergeTheme, type Layout, type SiteContent, type Theme } from "./content";

// Server-side data access. The Express API is reached directly from the server;
// the browser talks to it through the /api rewrite in next.config.ts.

export type Settings = Record<
  | "whatsappNumber"
  | "phone"
  | "email"
  | "address"
  | "membershipFee"
  | "instagram"
  | "facebook"
  | "youtube"
  | "cin"
  | "darpan"
  | "directorMessage"
  | "mapEmbedUrl"
  | "whatsappCommunity",
  string
>;

export type Job = {
  id: string;
  title: string;
  type: string;
  location: string;
  description: string;
  requirements: string;
  lastDate: string | null;
  createdAt: string;
};

export type EventItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  startsAt: string | null;
  venue: string | null;
  imageUrl: string | null;
  rsvpCount: number;
};

export type TeamMember = { id: string; name: string; role: string; bio: string | null; photoUrl: string | null; order?: number };
export type Testimonial = { id: string; name: string; location: string | null; quote: string };
export type GalleryImage = { id: string; url: string; caption: string };

type RawSiteData = {
  content?: unknown;
  theme?: unknown;
  layout?: unknown;
  settings: Settings;
  team: TeamMember[];
  events: EventItem[];
  testimonials: Testimonial[];
  gallery: GalleryImage[];
  stats: { members: number; eventsHeld: number };
};

export type SiteData = Omit<RawSiteData, "content" | "theme" | "layout"> & { content: SiteContent; theme: Theme; layout: Layout };

const API_URL = process.env.API_URL ?? (process.env.NODE_ENV === "production" ? "" : "http://localhost:4000");

/** Used if the API is unreachable (e.g. during a static build) so the site still renders with real details. */
const FALLBACK_RAW: RawSiteData = {
  settings: {
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919309019127",
    phone: "+91 93090 19127",
    email: "secondbeginning50plus@gmail.com",
    address: "04/503, Sagar Enclave, Kunal Housing Society, Jaitala, Nagpur – 440036, Maharashtra",
    membershipFee: "",
    instagram: "https://www.instagram.com/second_beginning_50plus/",
    facebook: "",
    youtube: "",
    cin: "U88100ME2026NPL476340",
    darpan: "MH/2026/1186341",
    directorMessage: "",
    mapEmbedUrl: "",
    whatsappCommunity: "",
  },
  team: [
    { id: "t1", name: "Vidhi Jha", role: "Founder & Director", bio: null, photoUrl: "/images/vidhi-jha.jpg", order: 1 },
    { id: "t2", name: "Ekta Rahul Bhaiya", role: "Vice President", bio: "Interior designer, Vastu consultant and motivational speaker. Women of the Year 2022.", photoUrl: "/images/team/ekta-bhaiya.jpg", order: 2 },
    { id: "t3", name: "Suruchi Diwakarrao Ade", role: "Secretary", bio: "Interior designer and founder of SUTARRA the design co., with 10+ years in modular furniture.", photoUrl: "/images/team/suruchi-ade.jpg", order: 3 },
    { id: "t11", name: "Dr. Harsha Jharia", role: "Core Team", bio: "Chief Administrative Officer, Women’s Education Society, L.A.D. College for Women, Nagpur. Woman of the Year 2023.", photoUrl: "/images/team/harsha-jharia.jpg", order: 11 },
    { id: "t12", name: "Nikita Deepak Bagdi", role: "Core Team", bio: "Director, Bagdi Builders & Developers, and Past President, Pragati Rajasthani Mahila Mandal.", photoUrl: "/images/team/nikita-bagdi.jpg", order: 12 },
    { id: "t13", name: "Vandana Vyas", role: "Core Team", bio: "Award-winning dancer and social worker — titles include Mrs. Khoobsurat and Shrimati Nagpur.", photoUrl: "/images/team/vandana-vyas.jpg", order: 13 },
    ...["Padmashree Sarda", "Preeti Chaudhary", "Deepti Wakade", "Bhavna Jain", "Nazish"].map((name, i) => ({
      id: `c${i}`,
      name,
      role: "Core Committee",
      bio: null,
      photoUrl: null,
      order: 20 + i,
    })),
    ...["Neeraj Jain", "Priya Sinha", "Meenakshi Kulkarni", "Dharna Awasthi"].map((name, i) => ({
      id: `h${i}`,
      name,
      role: "Honour Member",
      bio: null,
      photoUrl: null,
    })),
  ],
  events: [],
  testimonials: [],
  gallery: [
    { id: "g1", url: "/images/members-together.jpg", caption: "Diwali together" },
    { id: "g2", url: "/images/core-committee-award.jpg", caption: "Our core committee" },
    { id: "g3", url: "/images/meri-kahani-gathering.jpg", caption: "Meri Kahani, Meri Zubani" },
    { id: "g4", url: "/images/celebration-dance.jpg", caption: "Dance and celebration" },
  ],
  stats: { members: 0, eventsHeld: 0 },
};

function finalize(raw: RawSiteData): SiteData {
  return { ...raw, content: mergeContent(raw.content), theme: mergeTheme(raw.theme), layout: mergeLayout(raw.layout) };
}
export const FALLBACK: SiteData = finalize(FALLBACK_RAW);

/** Always reads live data, so anything saved in the admin panel shows on the very next page load. */
export const getSite = cache(async function getSite(): Promise<SiteData> {
  if (!API_URL) return FALLBACK;
  try {
    const res = await fetch(`${API_URL}/api/site`, { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as RawSiteData;
    // fall back to env WhatsApp number when not yet set in admin
    if (!data.settings.whatsappNumber) data.settings.whatsappNumber = FALLBACK.settings.whatsappNumber;
    return finalize(data);
  } catch {
    return FALLBACK;
  }
});

export async function getCareers(): Promise<Job[]> {
  if (!API_URL) return [];
  try {
    const res = await fetch(`${API_URL}/api/careers`, { cache: "no-store" });
    if (!res.ok) return [];
    return (await res.json()) as Job[];
  } catch {
    return [];
  }
}
