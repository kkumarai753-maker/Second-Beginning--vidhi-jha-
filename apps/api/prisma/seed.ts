import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const url = process.env.DATABASE_URL!;
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }, { schema: new URL(url).searchParams.get("schema") ?? undefined }) });

async function main() {
  // Real, verified details from the Certificate of Incorporation and NGO DARPAN registration.
  const settings: Record<string, string> = {
    email: "secondbeginning50plus@gmail.com",
    address: "04/503, Sagar Enclave, Kunal Housing Society, Jaitala, Nagpur – 440036, Maharashtra",
    cin: "U88100ME2026NPL476340",
    darpan: "MH/2026/1186341",
    // Contact from the Second Beginning brochure: Vidhi Jha
    whatsappNumber: process.env.WHATSAPP_NUMBER || "919309019127",
    phone: "+91 93090 19127",
    membershipFee: "",
    instagram: "https://www.instagram.com/second_beginning_50plus/",
    facebook: "",
    youtube: "",
    directorMessage: "",
    mapEmbedUrl: "",
  };
  for (const [key, value] of Object.entries(settings)) {
    await prisma.setting.upsert({ where: { key }, create: { key, value }, update: {} });
  }

  if ((await prisma.teamMember.count()) === 0) {
    // Founder & Director, then the Core Team chart (order 2–9 = first row, 10–19 = second row),
    // then the core committee / honour members lists (launch invitation)
    const committee = ["Padmashree Sarda", "Preeti Chaudhary", "Deepti Wakade", "Bhavna Jain", "Nazish"];
    const honour = ["Neeraj Jain", "Priya Sinha", "Meenakshi Kulkarni", "Dharna Awasthi"];
    await prisma.teamMember.createMany({
      data: [
        { name: "Vidhi Jha", role: "Founder & Director", bio: null, photoUrl: "/images/vidhi-jha.jpg", order: 1 },
        { name: "Ekta Rahul Bhaiya", role: "Vice President", bio: "Interior designer, Vastu consultant and motivational speaker. Women of the Year 2022.", photoUrl: "/images/team/ekta-bhaiya.jpg", order: 2 },
        { name: "Suruchi Diwakarrao Ade", role: "Secretary", bio: "Interior designer and founder of SUTARRA the design co., with 10+ years in modular furniture.", photoUrl: "/images/team/suruchi-ade.jpg", order: 3 },
        { name: "Dr. Harsha Jharia", role: "Core Team", bio: "Chief Administrative Officer, Women’s Education Society, L.A.D. College for Women, Nagpur. Woman of the Year 2023.", photoUrl: "/images/team/harsha-jharia.jpg", order: 11 },
        { name: "Nikita Deepak Bagdi", role: "Core Team", bio: "Director, Bagdi Builders & Developers, and Past President, Pragati Rajasthani Mahila Mandal.", photoUrl: "/images/team/nikita-bagdi.jpg", order: 12 },
        { name: "Vandana Vyas", role: "Core Team", bio: "Award-winning dancer and social worker — titles include Mrs. Khoobsurat and Shrimati Nagpur.", photoUrl: "/images/team/vandana-vyas.jpg", order: 13 },
        ...committee.map((name, i) => ({ name, role: "Core Committee", order: 20 + i })),
        ...honour.map((name, i) => ({ name, role: "Honour Member", order: 30 + i })),
      ],
    });
  }

  // One-time update (Dec 2026): the team is now the Core Committee and Executive Committee lists from the client.
  // Honour members and the old chart are removed; photos and bios already uploaded for the same people are kept.
  // Runs once per database (flag in Setting); later changes are made in Admin → Team & stories.
  const TEAM_FLAG = "teamCommittees2026";
  if (!(await prisma.setting.findUnique({ where: { key: TEAM_FLAG } }))) {
    const existing = await prisma.teamMember.findMany();
    const carry = (key?: string) => {
      const m = key ? existing.find((x) => x.name.toLowerCase().includes(key)) : undefined;
      return { photoUrl: m?.photoUrl ?? null, bio: m?.bio ?? null };
    };
    const core: [string, string?][] = [
      ["Mrs. Vidhi Jha", "vidhi"],
      ["Suruchi Adde", "suruchi"],
      ["Mrs. Ekta Bhaiya", "ekta"],
      ["Dr. Harsha Jhariya", "harsha"],
      ["Mrs. Vandana Vyas", "vandana"],
      ["Mrs. Nikita Bagdi", "nikita"],
      ["Mrs. Deepti Wakade", "deepti"],
    ];
    const executive = [
      "Dr. Preeti Sawarkar",
      "Mrs. Puja Jham",
      "Mrs. Shalu Mishra",
      "Bhavana Jain",
      "Meena Gupta",
      "Dr. Swati Giri",
      "Neeta Nayak",
      "Alka Tote",
      "Aarti Bhoyar",
    ];
    const data = [
      ...core.map(([name, key], i) => ({ name, role: "Core Committee", order: 1 + i, ...carry(key) })),
      // Old names-only entries had no photos or bios, so executive members start fresh
      ...executive.map((name, i) => ({ name, role: "Executive Committee", order: 101 + i, photoUrl: null, bio: null })),
    ];
    await prisma.$transaction([
      prisma.teamMember.deleteMany({}),
      prisma.teamMember.createMany({ data }),
      prisma.setting.create({ data: { key: TEAM_FLAG, value: new Date().toISOString() } }),
    ]);
    console.log(`Team updated: ${core.length} core committee, ${executive.length} executive committee members`);
  }

  if ((await prisma.event.count()) === 0) {
    await prisma.event.createMany({
      data: [
        {
          slug: "monthly-networking-meet",
          title: "Monthly Networking Meet",
          category: "Networking",
          description: "Tea, introductions and good conversation. New members and first-time guests are warmly welcome.",
          imageUrl: "/images/members-together.jpg",
        },
        {
          slug: "health-and-wellness-session",
          title: "Health & Wellness Session",
          category: "Wellness",
          description: "Gentle yoga and a talk on staying active and healthy after 50.",
          imageUrl: "/images/speaker-on-stage.jpg",
        },
        {
          slug: "travel-and-picnic",
          title: "Travel & Picnic Day",
          category: "Travel",
          description: "A day out together — fresh air, photos, songs and memories.",
          imageUrl: "/images/joyful-moments.jpg",
        },
      ],
    });
  }

  if ((await prisma.galleryImage.count()) === 0) {
    await prisma.galleryImage.createMany({
      data: [
        { url: "/images/members-together.jpg", caption: "Diwali together", order: 1 },
        { url: "/images/core-committee-award.jpg", caption: "Our core committee", order: 2 },
        { url: "/images/meri-kahani-gathering.jpg", caption: "Meri Kahani, Meri Zubani — 22 Aug 2026", order: 3 },
        { url: "/images/celebration-dance.jpg", caption: "Dance and celebration", order: 4 },
        { url: "/images/lamp-lighting.jpg", caption: "Lighting the lamp", order: 5 },
        { url: "/images/award-moment.jpg", caption: "An award moment", order: 6 },
        { url: "/images/joyful-moments.jpg", caption: "Pure joy on the dance floor", order: 7 },
        { url: "/images/dance-floor.jpg", caption: "Everyone joins the dance", order: 8 },
        { url: "/images/speaker-on-stage.jpg", caption: "Sharing her story", order: 9 },
        { url: "/images/audience-smiles.jpg", caption: "A hall full of smiles", order: 10 },
        { url: "/images/programme-audience.jpg", caption: "Listening and learning together", order: 11 },
        { url: "/images/diwali-sneh-milan.jpg", caption: "Diwali Sneh Milan — Nov 2026", order: 12 },
        { url: "/images/launch-guests-group.jpg", caption: "Our launch with IPS Vinita Sahu — 2 Aug 2026", order: 13 },
        { url: "/images/launch-guests-group-2.jpg", caption: "Core committee and guests at the launch", order: 14 },
      ],
    });
  }

  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    await prisma.adminUser.upsert({
      where: { email },
      create: { email, name: "Admin", passwordHash: await bcrypt.hash(password, 12) },
      update: {},
    });
    console.log(`Admin user ready: ${email}`);
  } else {
    console.log("ADMIN_EMAIL / ADMIN_PASSWORD not set — skipping admin user");
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
