// Website content model. Everything here can be edited from Admin → Website editor;
// these values are the defaults used until something is saved.
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  Briefcase,
  Gift,
  GraduationCap,
  HandHeart,
  HeartHandshake,
  HeartPulse,
  Mic,
  Music,
  Palette,
  PartyPopper,
  Sparkles,
  TreePalm,
  Users,
  BookOpen,
  Camera,
  Coffee,
  Flower2,
  Globe,
  Leaf,
  Lightbulb,
  Smile,
  Star,
  Sun,
  Trophy,
  Utensils,
} from "lucide-react";

/* ---------- icons the editor can choose from ---------- */
export const ICONS: Record<string, LucideIcon> = {
  users: Users,
  "heart-pulse": HeartPulse,
  briefcase: Briefcase,
  mic: Mic,
  music: Music,
  "tree-palm": TreePalm,
  palette: Palette,
  gift: Gift,
  "hand-heart": HandHeart,
  sparkles: Sparkles,
  "heart-handshake": HeartHandshake,
  activity: Activity,
  "graduation-cap": GraduationCap,
  "party-popper": PartyPopper,
  "book-open": BookOpen,
  camera: Camera,
  coffee: Coffee,
  flower: Flower2,
  globe: Globe,
  leaf: Leaf,
  lightbulb: Lightbulb,
  smile: Smile,
  star: Star,
  sun: Sun,
  trophy: Trophy,
  utensils: Utensils,
};
export const iconFor = (name?: string): LucideIcon => (name && ICONS[name]) || Sparkles;

/* ---------- types ---------- */
export type IconItem = { title: string; text: string; icon: string };
export type JourneyItem = { date: string; title: string; place: string; text: string; people?: string; image: string; imageAlt?: string; fit?: string };
export type PressItem = { outlet: string; date: string; headline: string; english: string; image: string; event: string };
export type VoiceItem = { text: string; name: string; role: string };
export type VideoItem = { src: string; poster: string; title: string; text: string };
export type StatItem = { value: number; prefix?: string; suffix?: string; label: string };

export type SiteContent = {
  brand: { name: string; subtitle: string; logoUrl: string; tagline: string; hinglish: string; motto: string; about: string; pillars: string[]; topBarText: string; city: string };
  hero: { kicker: string; title: string; text: string; videoUrl: string; posterUrl: string; joinLabel: string; whatsappLabel: string; rotatingPrefix: string };
  stats: { items: StatItem[] };
  welcome: { eyebrow: string; title: string; text: string; image: string; smallImage: string; badges: string[] };
  founder: { eyebrow: string; title: string; name: string; role: string; photo: string; summary: string; highlights: string[]; motto: string };
  visionMission: { title: string; vision: string; visionText: string; missionText: string; mission: string[] };
  journey: { eyebrow: string; title: string; text: string; items: JourneyItem[] };
  videos: { eyebrow: string; title: string; items: VideoItem[] };
  whyJoin: { eyebrow: string; title: string; items: IconItem[] };
  activities: { eyebrow: string; title: string; pageTitle: string; pageText: string; pageImage: string; items: IconItem[] };
  press: { eyebrow: string; title: string; text: string; pageTitle: string; pageText: string; pageImage: string; items: PressItem[] };
  voices: { eyebrow: string; title: string; note: string; items: VoiceItem[] };
  membership: { eyebrow: string; title: string; benefits: string[]; stepsTitle: string; steps: { title: string; text: string }[]; ageGroups: string[] };
  gallerySection: { eyebrow: string; title: string };
  team: { eyebrow: string; title: string };
  about: {
    heroTitle: string;
    heroImage: string;
    storyTitle: string;
    story: string;
    storyImage: string;
    whatWeDoEyebrow: string;
    whatWeDoTitle: string;
    whatWeDo: IconItem[];
    beliefTitle: string;
    belief: string;
    beliefQuote: string;
    identityTitle: string;
    identity: string;
    joinTitle: string;
    joinText: string;
    closing: string[];
  };
  cta: { title: string; text: string; image: string };
  contact: { eyebrow: string; title: string; text: string; contactName: string; pageTitle: string; pageText: string };
  events: { eyebrow: string; title: string; pageText: string; pageImage: string };
  join: { title: string; text: string; image: string };
  footer: { note: string };
  careers: { title: string; text: string; image: string; emptyTitle: string; emptyText: string };
};

export type Theme = { primary: string; secondary: string; highlight: string; background: string };
export type HomeSection = { key: string; visible: boolean };
export type Layout = { home: HomeSection[] };

/* ---------- defaults (real content from the client's material) ---------- */
export const DEFAULT_CONTENT: SiteContent = {
  brand: {
    name: "Second Beginning",
    subtitle: "Welfare Foundation",
    logoUrl: "/brand/sb-mark.svg",
    tagline: "Your best chapter begins here.",
    hinglish: "Let’s Enjoy, Jara Social Ho Jaye!",
    motto: "नई सोच • नई पहचान • नई उड़ान",
    about: "Second Beginning is a women-led social empowerment initiative based in Nagpur, Maharashtra, created with a powerful belief: every woman deserves the opportunity to rediscover herself, pursue her dreams and celebrate life at every age.",
    pillars: ["Connect", "Learn", "Inspire", "Celebrate"],
    topBarText: "Registered Section 8 NGO",
    city: "Nagpur",
  },
  hero: {
    kicker: "A community for women 50+ · Nagpur",
    title: "Your best chapter begins here.",
    text: "Life after 50 is not an ending. It’s a new beginning. Every woman deserves the opportunity to rediscover herself, pursue her dreams and celebrate life at every age.",
    videoUrl: "/videos/hero-loop.mp4",
    posterUrl: "/images/celebration-dance.jpg",
    joinLabel: "Join the Community",
    whatsappLabel: "WhatsApp Vidhi ji",
    rotatingPrefix: "Together we",
  },
  stats: {
    items: [
      { value: 2026, label: "Launched on 2 August in Nagpur" },
      { value: 50, suffix: "+", label: "Women at our launch ceremony" },
      { value: 100, prefix: "~", label: "Women shared their life stories" },
      { value: 18, label: "Newspaper features so far" },
    ],
  },
  welcome: {
    eyebrow: "Welcome to Second Beginning",
    title: "Life after 50 is not an ending. It’s a new beginning.",
    text: "Second Beginning believes that a woman’s life does not stop after fulfilling her responsibilities towards her family, children and society. After years of dedicating themselves to others, women deserve an opportunity to rediscover their own identity.\n\nनई सोच • नई पहचान • नई उड़ान\nAge is just a number. Every woman deserves a new beginning.",
    image: "/images/group-ips-felicitation.jpg",
    smallImage: "/images/lamp-lighting-felicitation.jpg",
    badges: ["Launched 2 August 2026", "Section 8 not-for-profit", "NGO DARPAN registered"],
  },
  founder: {
    eyebrow: "Our founder",
    title: "Mrs. Vidhi Jha",
    name: "Vidhi Jha",
    role: "Founder",
    photo: "/images/vidhi-jha.jpg",
    summary:
      "Second Beginning is founded on the vision and initiative of Mrs. Vidhi Jha, who believes that every woman deserves recognition, companionship, opportunities and a platform to rediscover her individuality.\n\nHer vision is to create more than a community — a supportive ecosystem where women inspire women, celebrate achievements, share knowledge and move forward together.\n\nThrough Second Beginning, she aims to transform the perception of life after 50 from a phase of slowing down into an exciting opportunity for growth, contribution and new possibilities.",
    highlights: [
      "National Director, Women’s Wing, JCI (2013–14) and Zone Director (2012–13)",
      "Lions Club International — Region Chairperson, Zone Chairperson and Charter President",
      "President, Sangini Foundation (2008 – present)",
      "Founder President, Udan Women’s Organization (with Navbharat Press, 2005–2010)",
      "M.Sc., M.A. and M.Ed.",
    ],
    motto: "Empowering women. Inspiring youth. Building a stronger, inclusive India.",
  },
  visionMission: {
    title: "Our vision & mission",
    vision: "To create an inclusive, vibrant and empowering community where women can live their second innings with dignity, confidence, independence and purpose.",
    visionText: "We envision a society where women are not defined by their age, but recognised for their wisdom, capabilities, experiences and limitless potential.",
    missionText:
      "To empower women through meaningful opportunities, lifelong learning, social engagement, health awareness, financial literacy, entrepreneurship and community participation.\n\nWe aim to build a supportive environment where women connect, inspire one another, discover new possibilities and continue contributing meaningfully to society.",
    mission: [],
  },
  journey: {
    eyebrow: "Our journey so far",
    title: "Every programme, a new beginning",
    text: "Real moments from the first months of Second Beginning.",
    items: [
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
        text: "More than 50 women and students cooked in three categories — millets, corn and Ganeshotsav special modak. Six special children, including deaf and mute children, also took part. The oats modak won first prize.",
        people: "Chief Guest Mrs. Vrunda Thakre · Judges Chef Neeraj Jain, Chef Vishal Chawre, Chef Punam Rathi, Nandita Sapra and Urvashi Nagurkar · Coordinated by Dr. Harsha Jharia and Deepti Wakade under the guidance of Vidhi Jha · Supported by Dr. Pooja Saoji, President, Inner Wheel Club of Nagpur",
        image: "/press/city-bhaskar-cooking-competition.jpg",
        imageAlt: "City Bhaskar clipping about the Second Beginning cooking competition",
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
        date: "Nov 2026",
        title: "Diwali Sneh Milan",
        place: "Regal Banquet Hall, Sitabuldi, Nagpur",
        text: "Over 50 women celebrated Diwali together with songs, music, games, Antakshari and a special Lakshmi–Ganesh themed Housie.",
        people: "Led by founder Mrs. Vidhi Jha · Coordinated by Mrs. Ekta Bhaiya and Mrs. Shweta Giri · Housie by Project Director Mrs. Bhavna Jain · Talks by Dr. Swati Giri on a healthy Diwali and Dr. Harsha Jharia on the changing face of Diwali",
        image: "/images/diwali-sneh-milan.jpg",
        imageAlt: "Members of Second Beginning holding diyas at the Diwali Sneh Milan",
      },
    ],
  },
  videos: {
    eyebrow: "Watch",
    title: "See the joy for yourself",
    items: [
      { src: "/videos/launch-highlights.mp4", poster: "/images/celebration-dance.jpg", title: "Dance, laughter and celebration", text: "Highlights from a Second Beginning gathering." },
      { src: "/videos/programme-moments.mp4", poster: "/images/audience-smiles.jpg", title: "A full hall of inspiring women", text: "Moments from one of our programmes." },
    ],
  },
  whyJoin: {
    eyebrow: "Why join us",
    title: "Five reasons women join Second Beginning",
    items: [
      { title: "Build Lifelong Friendships", text: "Meet inspiring women with similar interests.", icon: "heart-handshake" },
      { title: "Stay Active & Healthy", text: "Wellness sessions, yoga, fitness and healthy living.", icon: "activity" },
      { title: "Learn Something New", text: "Skill development, hobbies, workshops and entrepreneurship.", icon: "graduation-cap" },
      { title: "Celebrate Every Moment", text: "Travel, festivals, cultural events and joyful experiences.", icon: "party-popper" },
      { title: "Give Back to Society", text: "Participate in meaningful community service initiatives.", icon: "hand-heart" },
    ],
  },
  activities: {
    eyebrow: "Monthly activities",
    title: "Something to look forward to, every month",
    pageTitle: "Something joyful, every single month",
    pageText: "From chai-and-chat networking meets to yoga, workshops, festivals and trips — there is always something to look forward to.",
    pageImage: "/images/joyful-moments.jpg",
    items: [
      { title: "Networking Meets", text: "Monthly get-togethers to meet new friends over chai.", icon: "users" },
      { title: "Health & Wellness Sessions", text: "Yoga, fitness and talks on healthy living.", icon: "heart-pulse" },
      { title: "Women Entrepreneurs Forum", text: "Share, learn and grow your business or idea.", icon: "briefcase" },
      { title: "Motivational Talks", text: "Inspiring speakers and real-life stories.", icon: "mic" },
      { title: "Cultural Programs", text: "Music, dance, poetry and celebration of our roots.", icon: "music" },
      { title: "Travel & Picnics", text: "Day trips and outings with the whole group.", icon: "tree-palm" },
      { title: "Hobby Workshops", text: "Art, craft, cooking and new skills to try.", icon: "palette" },
      { title: "Festival Celebrations", text: "Every festival is better celebrated together.", icon: "gift" },
      { title: "Community Service Initiatives", text: "Meaningful ways to give back to society.", icon: "hand-heart" },
      { title: "Fun Activities & Much More!", text: "Games, contests and plenty of laughter.", icon: "sparkles" },
    ],
  },
  press: {
    eyebrow: "In the news",
    title: "Nagpur is talking about Second Beginning",
    text: "Tap any clipping to read it.",
    pageTitle: "Our story, in Nagpur’s newspapers",
    pageText: "Hindi, Marathi and English newspapers covered our launch, Meri Kahani Meri Zubani, the cooking competition, Finding Her Voice and our Diwali Sneh Milan. Tap a clipping to read it.",
    pageImage: "/press/proud-moment-collage.jpg",
    items: [
      { outlet: "Lokmat Times", date: "18 Nov 2026", headline: "Second Beginning celebrates Diwali with women’s get-together", english: "Over 50 women aged 50+ enjoyed music, dance, games and Antakshari at the Diwali Sneh Milan led by founder Vidhi Jha.", image: "/press/lokmat-times-diwali-milan.jpg", event: "Diwali Sneh Milan" },
      { outlet: "Navbharat", date: "18 Nov 2026", headline: "सेकंड बिगनिंग का दिवाली मिलन", english: "Songs, games and Antakshari at the Diwali Sneh Milan, coordinated by Ekta Bhaiya and Shweta Giri.", image: "/press/navbharat-diwali-milan.jpg", event: "Diwali Sneh Milan" },
      { outlet: "Navprabhat", date: "18 Nov 2026", headline: "सेकंड बिगनिंग के स्नेह मिलन में सजी गीत-संगीत और खुशियों की महफिल", english: "“Diwali is a festival not only of lamps but of hearts coming together,” said founder Vidhi Jha.", image: "/press/navprabhat-diwali-milan.jpg", event: "Diwali Sneh Milan" },
      { outlet: "Vidarbh Ki Baat", date: "18 Nov 2026", headline: "सेकंड बिगनिंग के दिवाली स्नेह मिलन में सजी गीत-संगीत और खुशियों की महफिल", english: "Women 50+ joined in with games and Antakshari; Project Director Bhavna Jain organised a Lakshmi–Ganesh themed Housie.", image: "/press/vidarbh-ki-baat-diwali-milan.jpg", event: "Diwali Sneh Milan" },
      { outlet: "Dainik Bhaskar", date: "Nov 2026", headline: "खुद के लिए समय निकालना जरूरी", english: "Taking time for yourself matters — moments of laughter and joy at the Diwali Sneh Milan.", image: "/press/dainik-bhaskar-diwali-milan.jpg", event: "Diwali Sneh Milan" },
      { outlet: "Deshonnati", date: "Nov 2026", headline: "सेकंड बिगनिंगतर्फे दिवाळी स्नेहमिलन", english: "Marathi coverage: songs, games and Antakshari, and Dr Harsha Jharia on the changing face of Diwali.", image: "/press/deshonnati-diwali-milan.jpg", event: "Diwali Sneh Milan" },
      { outlet: "Sinhavani Vrutta", date: "17 Nov 2026", headline: "सेकंड बिगनिंगच्या दिवाळी स्नेहमिलनात गीत-संगीताची रंगत", english: "Marathi coverage of the Diwali Sneh Milan at Regal Banquet Hall, Sitabuldi.", image: "/press/sinhavani-diwali-milan.jpg", event: "Diwali Sneh Milan" },
      { outlet: "Lokmat Times", date: "13 Oct 2026", headline: "Women urged to find their voice & value their feelings", english: "Coverage of the Finding Her Voice session on World Mental Health Day.", image: "/press/lokmat-times-finding-her-voice.jpg", event: "Finding Her Voice" },
      { outlet: "Dainik Bhaskar", date: "Sep 2026", headline: "कुकिंग में महिलाओं ने दिखाया हुनर", english: "Over 50 entries in millets, corn and modak categories at Press Club Nagpur; the oats modak won first prize and six special children took part.", image: "/press/city-bhaskar-cooking-competition.jpg", event: "Cooking competition" },
      { outlet: "Dainik Bhaskar", date: "Aug 2026", headline: "संघर्ष व चुनौतियों से लिखी सफलता की कहानी", english: "Success stories written through struggle — on Meri Kahani, Meri Zubani.", image: "/press/dainik-bhaskar-meri-kahani.jpg", event: "Meri Kahani, Meri Zubani" },
      { outlet: "Nagpur daily", date: "Aug 2026", headline: "हर कहानी में छुपी है एक नई शुरुआत", english: "Every story hides a new beginning — about 100 women shared their journeys.", image: "/press/meri-kahani-har-kahani.jpg", event: "Meri Kahani, Meri Zubani" },
      { outlet: "Lokmat Samachar", date: "4 Aug 2026", headline: "50 प्लस महिलाओं को मिला नई उड़ान का मंच", english: "Launch of Second Beginning – A Community for Women 50+; IPS Vinita Sahu said life is for living, not just for passing.", image: "/press/lokmat-samachar-launch.jpg", event: "Launch ceremony" },
      { outlet: "Deshonnati", date: "3 Aug 2026", headline: "50+ महिलाओं को मिला नई उड़ान का मंच", english: "Women 50+ get a new platform to soar — on the launch ceremony.", image: "/press/deshonnati-launch.jpg", event: "Launch ceremony" },
      { outlet: "Vidarbh Ki Baat", date: "3 Aug 2026", headline: "50 से अधिक महिलाओं को मिला नई उड़ान का मंच", english: "Grand launch of Second Beginning on Wardha Road.", image: "/press/vidarbh-ki-baat-launch.jpg", event: "Launch ceremony" },
      { outlet: "Hindi daily", date: "Aug 2026", headline: "जीवन को काटे नहीं, खुलकर जिएं : विनीता साहू", english: "Age is just a number — make time for yourself and bring out your hidden talents, said Additional CP Vinita Sahu.", image: "/press/hindi-daily-launch-vinita-sahu.jpg", event: "Launch ceremony" },
      { outlet: "Hindi daily", date: "Aug 2026", headline: "जीवन को काटें नहीं, खुलकर जियें", english: "Don’t just pass life — live it fully, said IPS Vinita Sahu at the launch.", image: "/press/launch-jeevan-ko-katen-nahin.jpg", event: "Launch ceremony" },
      { outlet: "Navarashtra", date: "Aug 2026", headline: "जीवन जगण्यासाठी, काढण्यासाठी नव्हे", english: "Life is for living, not for passing time — Marathi coverage of the launch.", image: "/press/navarashtra-launch.jpg", event: "Launch ceremony" },
      { outlet: "English daily, Nagpur", date: "Aug 2026", headline: "Second Beginning offers new platform for women above 50", english: "More than 50 women joined the launch at Hotel Airport Centre Point, Wardha Road; Vinita Sahu said there is no age limit for dreams.", image: "/press/english-daily-launch.jpg", event: "Launch ceremony" },
    ],
  },
  voices: {
    eyebrow: "Words that inspired us",
    title: "What our guests told the women of Nagpur",
    note: "As reported in the newspapers (paraphrased).",
    items: [
      { text: "Age is only a number. Life truly begins at this stage — take time for yourself and bring your hidden talents out.", name: "Ms. Vinita Sahu (IPS)", role: "Additional Commissioner of Police, Nagpur — at our launch" },
      { text: "Fifty-plus is the real beginning. Stay healthy, keep learning and fulfil the wishes you kept aside for so long.", name: "Mrs. Sukeshini Telgote", role: "Assistant Commissioner, Social Welfare Department — at our launch" },
      { text: "Speaking up reflects self-respect and emotional well-being, not confrontation.", name: "Dr Rozina Rana", role: "Psychologist & life coach — at Finding Her Voice" },
      { text: "Diwali is a festival not only of lamps, but of hearts coming together. Amid home responsibilities, women 50+ must make time for themselves.", name: "Mrs. Vidhi Jha", role: "Founder, Second Beginning — at the Diwali Sneh Milan" },
      { text: "The ways we celebrate festivals may change with time, but the heart of our culture and traditions must always remain.", name: "Dr. Harsha Jharia", role: "CEO & former Vice Principal, LAD College — at the Diwali Sneh Milan" },
    ],
  },
  membership: {
    eyebrow: "Benefits for members",
    title: "More than a club. A circle of support.",
    benefits: [
      "Meet like-minded women",
      "Expand your social and professional network",
      "Learn new skills",
      "Promote your business or talent",
      "Participate in exclusive events",
      "Be part of a supportive community",
    ],
    stepsTitle: "How to join — 4 simple steps",
    steps: [
      { title: "Fill the form", text: "Takes 2 minutes — or simply message us on WhatsApp." },
      { title: "Get a welcome call", text: "Our team calls you and answers every question." },
      { title: "Attend as a guest", text: "Come to one meet-up and feel the warmth yourself." },
      { title: "Become a member", text: "Complete membership and join the family." },
    ],
    ageGroups: ["50–55", "56–60", "61–65", "66–70", "70+"],
  },
  gallerySection: { eyebrow: "Moments", title: "Memories we’re making together" },
  team: { eyebrow: "Our team", title: "The women behind Second Beginning" },
  about: {
    heroTitle: "Life after 50 is not an ending. It’s a new beginning.",
    heroImage: "/images/core-committee-award.jpg",
    storyTitle: "Who we are",
    story:
      "Founded by Mrs. Vidhi Jha, Second Beginning was launched on 2 August 2026 with a vision to bring women aged 50 and above together on a common platform of friendship, learning, confidence, independence and personal growth.\n\nWe recognise that after years of dedicating themselves to family, relationships and responsibilities, many women reach a stage in life when they deserve to rediscover their own identity, interests, ambitions and aspirations.\n\nSecond Beginning is that platform — a place where age is never a limitation, experience is celebrated as strength, and every woman is encouraged to write a new chapter of her life.",
    storyImage: "/images/meri-kahani-gathering.jpg",
    whatWeDoEyebrow: "Second Beginning",
    whatWeDoTitle: "What we do",
    whatWeDo: [
      { title: "Social Connection & Friendship", text: "Creating opportunities for women to build meaningful friendships, share experiences, overcome isolation and develop a strong support network.", icon: "heart-handshake" },
      { title: "Health & Wellness", text: "Promoting physical fitness, mental well-being, emotional health, healthy ageing and awareness through expert sessions and wellness activities.", icon: "heart-pulse" },
      { title: "Learning & Personal Development", text: "Encouraging lifelong learning, personality development, communication skills, digital awareness and new experiences.", icon: "graduation-cap" },
      { title: "Entrepreneurship & Financial Independence", text: "Supporting women entrepreneurs, aspiring business owners and professionals through networking, business opportunities, financial awareness and collaborative initiatives.", icon: "briefcase" },
      { title: "Talent, Culture & Creativity", text: "Providing platforms to celebrate individual talents through fashion shows, competitions, cultural programmes, creative activities and entertainment.", icon: "palette" },
      { title: "Travel, Recreation & Celebration", text: "Organising social gatherings, excursions, celebrations and recreational activities that bring happiness, confidence and togetherness.", icon: "tree-palm" },
      { title: "Community Development & Social Impact", text: "Extending our efforts beyond our members through inclusive initiatives, awareness programmes, skill development and opportunities that contribute to women’s empowerment and society.", icon: "hand-heart" },
    ],
    beliefTitle: "50 is not a full stop. It is a new chapter.",
    belief:
      "A woman can learn again, earn again, dream again, build friendships again, start a business, discover a talent and find a new purpose at any stage of life.",
    beliefQuote: "We don’t just encourage women to grow older gracefully; we encourage them to grow stronger, happier, healthier and more confidently.",
    identityTitle: "Our identity",
    identity:
      "Second Beginning is a registered not-for-profit initiative working towards women’s development and empowerment, with its foundation in Nagpur, Maharashtra. We believe in collective strength, meaningful relationships, equal opportunities and positive social change.",
    joinTitle: "Join the movement",
    joinText:
      "Whether you wish to make new friends, learn something new, explore entrepreneurship, showcase your talent, travel, improve your well-being or simply rediscover yourself, Second Beginning welcomes you.\n\nBecause your dreams don’t retire. Your identity doesn’t fade. And your best chapter may still be waiting to begin.",
    closing: ["A Community of Women. A Celebration of Life. A Movement of Empowerment.", "Together We Connect. Together We Grow. Together We Shine."],
  },
  cta: { title: "Are you ready for your second beginning?", text: "Together, we create memories, build bonds and inspire each other.", image: "/images/joyful-moments.jpg" },
  contact: {
    eyebrow: "Contact us",
    title: "We’d love to meet you.",
    text: "Leave a message and our team will call you back. Or simply say hello on WhatsApp.",
    contactName: "Vidhi Jha",
    pageTitle: "We’d love to hear from you",
    pageText: "Call, write, WhatsApp — or drop by our office in Jaitala, Nagpur.",
  },
  events: {
    eyebrow: "Coming up",
    title: "Come as a guest. Stay as a friend.",
    pageText: "Register in seconds and we’ll send you the details and a reminder on WhatsApp.",
    pageImage: "/images/celebration-dance.jpg",
  },
  join: {
    title: "Your best chapter begins here.",
    text: "Fill this short form — it takes about 2 minutes. Our team will call you to welcome you personally.",
    image: "/images/meri-kahani-gathering.jpg",
  },
  footer: { note: "Made with care in Nagpur" },
  careers: {
    title: "Work with us, grow with us",
    text: "Join the team behind Second Beginning — paid roles, internships and volunteering opportunities in Nagpur.",
    image: "/images/core-committee-award.jpg",
    emptyTitle: "No openings right now",
    emptyText: "We post new roles and volunteering opportunities here. Send us your details on WhatsApp and we’ll reach out when something fits.",
  },
};

// Navy + bronze, taken from the SB logo (bronze = dark end of the B gradient, highlight = its light gold end)
export const DEFAULT_THEME: Theme = { primary: "#0c1c38", secondary: "#a45a16", highlight: "#e0a64e", background: "#fbf8f3" };

export const HOME_SECTIONS: { key: string; label: string }[] = [
  { key: "stats", label: "Numbers strip" },
  { key: "welcome", label: "Welcome / about" },
  { key: "founder", label: "Founder" },
  { key: "visionMission", label: "Vision & mission" },
  { key: "journey", label: "Our journey (timeline)" },
  { key: "videos", label: "Videos" },
  { key: "whyJoin", label: "Why join us" },
  { key: "activities", label: "Monthly activities" },
  { key: "events", label: "Upcoming events" },
  { key: "press", label: "In the news" },
  { key: "voices", label: "Words that inspired us" },
  { key: "membership", label: "Benefits & how to join" },
  { key: "gallery", label: "Gallery" },
  { key: "team", label: "Team" },
  { key: "testimonials", label: "Member stories" },
  { key: "cta", label: "“Are you ready?” banner" },
  { key: "contact", label: "Contact form" },
];

export const DEFAULT_LAYOUT: Layout = { home: HOME_SECTIONS.map((s) => ({ key: s.key, visible: true })) };

/* ---------- merging saved edits over defaults ---------- */
function isObj(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

export function mergeContent(saved: unknown): SiteContent {
  if (!isObj(saved)) return DEFAULT_CONTENT;
  const out: Record<string, unknown> = { ...DEFAULT_CONTENT };
  for (const [k, def] of Object.entries(DEFAULT_CONTENT)) {
    const v = saved[k];
    if (isObj(v) && isObj(def)) out[k] = { ...def, ...v };
  }
  const c = out as SiteContent;
  // Content saved before the logo change still points at the old butterfly default → show the new SB logo.
  if (!c.brand.logoUrl || LEGACY_LOGOS.includes(c.brand.logoUrl)) c.brand = { ...c.brand, logoUrl: DEFAULT_CONTENT.brand.logoUrl };
  return c;
}
const LEGACY_LOGOS = ["/images/logo-mark.png", "/images/logo.png"];

const HEX = /^#[0-9a-f]{6}$/i;
export function mergeTheme(saved: unknown): Theme {
  const t = { ...DEFAULT_THEME };
  if (isObj(saved)) for (const k of Object.keys(t) as (keyof Theme)[]) if (typeof saved[k] === "string" && HEX.test(saved[k] as string)) t[k] = saved[k] as string;
  return t;
}

export function mergeLayout(saved: unknown): Layout {
  const home = isObj(saved) && Array.isArray(saved.home) ? (saved.home as HomeSection[]).filter((s) => HOME_SECTIONS.some((h) => h.key === s?.key)) : [];
  for (const s of DEFAULT_LAYOUT.home) if (!home.some((h) => h.key === s.key)) home.push(s);
  return { home };
}

/** CSS variables that recolour the whole public site. */
export function themeCss(t: Theme) {
  return `:root{--brand-primary:${t.primary};--brand-secondary:${t.secondary};--brand-highlight:${t.highlight};--brand-bg:${t.background}}`;
}

/** WCAG contrast ratio between two hex colours. */
export function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/activities", label: "Activities" },
  { href: "/events", label: "Events" },
  { href: "/gallery", label: "Gallery" },
  { href: "/news", label: "News" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
];

/** Registration facts (not editable copy). */
export const ORG = { legalName: "Second Beginning Welfare Foundation", incorporated: "20 August 2026" };
