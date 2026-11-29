// Static brand content, taken from the Second Beginning brochure and registration documents.
import type { LucideIcon } from "lucide-react";
import {
  Users,
  HeartPulse,
  Briefcase,
  Mic,
  Music,
  TreePalm,
  Palette,
  Gift,
  HandHeart,
  Sparkles,
  HeartHandshake,
  Activity,
  GraduationCap,
  PartyPopper,
} from "lucide-react";

export const ORG = {
  name: "Second Beginning",
  legalName: "Second Beginning Welfare Foundation",
  tagline: "Your best chapter begins here",
  hinglish: "Let’s Enjoy, Jara Social Ho Jaye!",
  pillars: ["Connect", "Learn", "Inspire", "Celebrate"],
  about:
    "Second Beginning is a vibrant community created for women aged 50+ to connect, learn, inspire, and celebrate life together.",
  vision: "To empower women to embrace the second phase of life with confidence, purpose, friendship, and joy.",
  incorporated: "20 August 2026",
  launched: "2 August 2026",
  whatsapp: "919309019127",
  city: "Nagpur",
};

export const MISSION = [
  "Build meaningful friendships",
  "Promote health and wellness",
  "Encourage entrepreneurship and skill development",
  "Organize social, cultural and recreational activities",
  "Inspire lifelong learning and community service",
];

export type Activity = { title: string; text: string; icon: LucideIcon };
export const ACTIVITIES: Activity[] = [
  { title: "Networking Meets", text: "Monthly get-togethers to meet new friends over chai.", icon: Users },
  { title: "Health & Wellness Sessions", text: "Yoga, fitness and talks on healthy living.", icon: HeartPulse },
  { title: "Women Entrepreneurs Forum", text: "Share, learn and grow your business or idea.", icon: Briefcase },
  { title: "Motivational Talks", text: "Inspiring speakers and real-life stories.", icon: Mic },
  { title: "Cultural Programs", text: "Music, dance, poetry and celebration of our roots.", icon: Music },
  { title: "Travel & Picnics", text: "Day trips and outings with the whole group.", icon: TreePalm },
  { title: "Hobby Workshops", text: "Art, craft, cooking and new skills to try.", icon: Palette },
  { title: "Festival Celebrations", text: "Every festival is better celebrated together.", icon: Gift },
  { title: "Community Service Initiatives", text: "Meaningful ways to give back to society.", icon: HandHeart },
  { title: "Fun Activities & Much More!", text: "Games, contests and plenty of laughter.", icon: Sparkles },
];

export const WHY_JOIN: Activity[] = [
  { title: "Build Lifelong Friendships", text: "Meet inspiring women with similar interests.", icon: HeartHandshake },
  { title: "Stay Active & Healthy", text: "Wellness sessions, yoga, fitness and healthy living.", icon: Activity },
  { title: "Learn Something New", text: "Skill development, hobbies, workshops and entrepreneurship.", icon: GraduationCap },
  { title: "Celebrate Every Moment", text: "Travel, festivals, cultural events and joyful experiences.", icon: PartyPopper },
  { title: "Give Back to Society", text: "Participate in meaningful community service initiatives.", icon: HandHeart },
];

export const BENEFITS = [
  "Meet like-minded women",
  "Expand your social and professional network",
  "Learn new skills",
  "Promote your business or talent",
  "Participate in exclusive events",
  "Be part of a supportive community",
];

export const JOIN_STEPS = [
  { title: "Fill the form", text: "Takes 2 minutes — or simply message us on WhatsApp." },
  { title: "Get a welcome call", text: "Our team calls you and answers every question." },
  { title: "Attend as a guest", text: "Come to one meet-up and feel the warmth yourself." },
  { title: "Become a member", text: "Complete membership and join the family." },
];

export const AGE_GROUPS = ["50–55", "56–60", "61–65", "66–70", "70+"];

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/activities", label: "Activities" },
  { href: "/events", label: "Events" },
  { href: "/gallery", label: "Gallery" },
  { href: "/news", label: "News" },
  { href: "/contact", label: "Contact" },
];

/* ---------- Real milestones, from the client's invitations and newspaper coverage ---------- */

export const STATS = [
  { value: 2026, suffix: "", label: "Launched on 2 August in Nagpur" },
  { value: 50, suffix: "+", label: "Women at our launch ceremony" },
  { value: 100, suffix: "", label: "Women shared their life stories", prefix: "~" },
  { value: 8, suffix: "", label: "Newspaper features so far" },
];

export type JourneyItem = {
  date: string;
  title: string;
  place: string;
  text: string;
  people?: string;
  image: string;
  imageAlt: string;
  fit?: "cover" | "contain";
};

export const JOURNEY: JourneyItem[] = [
  {
    date: "2 Aug 2026",
    title: "Launch Ceremony of Second Beginning",
    place: "Hotel Airport Centre Point, Wardha Road, Nagpur",
    text: "More than 50 women came together as Second Beginning – A Community for Women 50+ was launched with lamp lighting, dance performances and inspiring words.",
    people:
      "Inaugurated by Ms. Vinita Sahu (IPS), Additional Commissioner of Police, Nagpur · Chief Guest Mrs. Sukeshini Telgote, Assistant Commissioner, Social Welfare Department · Guests of Honour Mrs. Rupali Kale, Dr. Neha Godghate, Prof. Dr. Kavita R. Singh",
    image: "/press/launch-jeevan-ko-katen-nahin.jpg",
    imageAlt: "Newspaper photo of the launch ceremony with guests lighting the lamp",
    fit: "contain",
  },
  {
    date: "22 Aug 2026",
    title: "Meri Kahani, Meri Zubani",
    place: "Regal Banquet Hall, Fortune Mall, Sitabuldi, Nagpur",
    text: "Around 100 women — homemakers, doctors, advocates, architects, teachers and entrepreneurs — shared their life journeys, struggles and the lessons they learnt.",
    people: "Special guest Mrs. Mala Munde shared how she faced cancer with courage · Anchored by Mrs. Ekta Bhaiya · Vote of thanks by Mrs. Suruchi Ade",
    image: "/images/meri-kahani-gathering.jpg",
    imageAlt: "Group photo of women at the Meri Kahani, Meri Zubani programme",
  },
  {
    date: "23 Sep 2026",
    title: "Cooking Competition of Nagpur 2026",
    place: "Press Club, Civil Lines, Nagpur",
    text: "A pure-vegetarian cooking competition celebrating passion, talent and healthy living.",
    people: "Chief Guest Mrs. Vrunda Vikas Thakre · Judges Chef Neeraj Jain, Chef Vishal Chawre, Chef Punam Rathi",
    image: "/images/cooking-competition-invite.jpg",
    imageAlt: "Invitation for the Cooking Competition of Nagpur 2026",
    fit: "contain",
  },
  {
    date: "10 Oct 2026",
    title: "Finding Her Voice — World Mental Health Day",
    place: "Nagpur, with Women to Women Connect",
    text: "A session on expressing emotions confidently, self-care and healthier relationships, led by psychologist and life coach Dr Rozina Rana.",
    people: "Initiated by Mrs. Vidhi Jha · Conducted by Dr Swati Giri",
    image: "/press/lokmat-times-finding-her-voice.jpg",
    imageAlt: "Lokmat Times clipping about the Finding Her Voice session",
    fit: "contain",
  },
  {
    date: "Diwali 2026",
    title: "Diwali Together",
    place: "Nagpur",
    text: "Members celebrated the festival of lights together — dressed in their festive best, with plenty of laughter.",
    image: "/images/members-together.jpg",
    imageAlt: "Members of Second Beginning in festive sarees for Diwali",
  },
];

export type PressItem = { outlet: string; date: string; headline: string; english: string; image: string; event: string };

export const PRESS: PressItem[] = [
  {
    outlet: "Lokmat Times",
    date: "13 Oct 2026",
    headline: "Women urged to find their voice & value their feelings",
    english: "Coverage of the Finding Her Voice session on World Mental Health Day.",
    image: "/press/lokmat-times-finding-her-voice.jpg",
    event: "Finding Her Voice",
  },
  {
    outlet: "Dainik Bhaskar",
    date: "Aug 2026",
    headline: "संघर्ष व चुनौतियों से लिखी सफलता की कहानी",
    english: "Success stories written through struggle — on Meri Kahani, Meri Zubani.",
    image: "/press/dainik-bhaskar-meri-kahani.jpg",
    event: "Meri Kahani, Meri Zubani",
  },
  {
    outlet: "Nagpur daily",
    date: "Aug 2026",
    headline: "हर कहानी में छुपी है एक नई शुरुआत",
    english: "Every story hides a new beginning — about 100 women shared their journeys.",
    image: "/press/meri-kahani-har-kahani.jpg",
    event: "Meri Kahani, Meri Zubani",
  },
  {
    outlet: "Deshonnati",
    date: "3 Aug 2026",
    headline: "50+ महिलाओं को मिला नई उड़ान का मंच",
    english: "Women 50+ get a new platform to soar — on the launch ceremony.",
    image: "/press/deshonnati-launch.jpg",
    event: "Launch ceremony",
  },
  {
    outlet: "Vidarbh Ki Baat",
    date: "3 Aug 2026",
    headline: "50 से अधिक महिलाओं को मिला नई उड़ान का मंच",
    english: "Grand launch of Second Beginning on Wardha Road.",
    image: "/press/vidarbh-ki-baat-launch.jpg",
    event: "Launch ceremony",
  },
  {
    outlet: "Hindi daily",
    date: "Aug 2026",
    headline: "जीवन को काटें नहीं, खुलकर जियें",
    english: "Don’t just pass life — live it fully, said IPS Vinita Sahu at the launch.",
    image: "/press/launch-jeevan-ko-katen-nahin.jpg",
    event: "Launch ceremony",
  },
  {
    outlet: "Navarashtra",
    date: "Aug 2026",
    headline: "जीवन जगण्यासाठी, काढण्यासाठी नव्हे",
    english: "Life is for living, not for passing time — Marathi coverage of the launch.",
    image: "/press/navarashtra-launch.jpg",
    event: "Launch ceremony",
  },
  {
    outlet: "English daily, Nagpur",
    date: "Aug 2026",
    headline: "Second Beginning offers new platform for women above 50",
    english: "More than 50 women participated in the launch.",
    image: "/press/english-daily-launch.jpg",
    event: "Launch ceremony",
  },
];

/** Paraphrased from newspaper reports of our programmes (not verbatim). */
export const VOICES = [
  {
    text: "Age is only a number. Life truly begins at this stage — take time for yourself and bring your hidden talents out.",
    name: "Ms. Vinita Sahu (IPS)",
    role: "Additional Commissioner of Police, Nagpur — at our launch",
  },
  {
    text: "Fifty-plus is the real beginning. Stay healthy, keep learning and fulfil the wishes you kept aside for so long.",
    name: "Mrs. Sukeshini Telgote",
    role: "Assistant Commissioner, Social Welfare Department — at our launch",
  },
  {
    text: "Speaking up reflects self-respect and emotional well-being, not confrontation.",
    name: "Dr Rozina Rana",
    role: "Psychologist & life coach — at Finding Her Voice",
  },
];

export const FOUNDER = {
  name: "Vidhi Jha",
  role: "Founder & Director",
  photo: "/images/vidhi-jha.jpg",
  motto: "Empowering women. Inspiring youth. Building a stronger, inclusive India.",
  summary:
    "For over 19 years, Vidhi Jha has worked for women’s empowerment, youth and rural communities in Nagpur and beyond. Second Beginning is her vision of a shared stage where every woman can begin again — with confidence, friendship and purpose.",
  highlights: [
    "National Director, Women’s Wing, JCI (2013–14) and Zone Director (2012–13)",
    "Lions Club International — Region Chairperson, Zone Chairperson and Charter President",
    "President, Sangini Foundation (2008 – present)",
    "Founder President, Udan Women’s Organization (with Navbharat Press, 2005–2010)",
    "M.Sc., M.A. and M.Ed.",
  ],
};

export const VIDEOS = [
  { src: "/videos/launch-highlights.mp4", poster: "/images/celebration-dance.jpg", title: "Dance, laughter and celebration", text: "Highlights from a Second Beginning gathering." },
  { src: "/videos/programme-moments.mp4", poster: "/images/audience-smiles.jpg", title: "A full hall of inspiring women", text: "Moments from one of our programmes." },
];
