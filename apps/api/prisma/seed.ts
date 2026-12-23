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

  // One-time update: the founder is shown in "Meet our founder", so she is not repeated in the Core Committee cards.
  // The remaining Core Committee members are numbered 1, 2, 3 … again. Runs once per database.
  const FOUNDER_FLAG = "teamFounderNotInCore2026";
  if (!(await prisma.setting.findUnique({ where: { key: FOUNDER_FLAG } }))) {
    const core = await prisma.teamMember.findMany({ where: { role: "Core Committee" }, orderBy: { order: "asc" } });
    const founder = core.filter((m) => /vidhi/i.test(m.name));
    const rest = core.filter((m) => !/vidhi/i.test(m.name));
    await prisma.$transaction([
      prisma.teamMember.deleteMany({ where: { id: { in: founder.map((m) => m.id) } } }),
      ...rest.map((m, i) => prisma.teamMember.update({ where: { id: m.id }, data: { order: 1 + i } })),
      prisma.setting.create({ data: { key: FOUNDER_FLAG, value: new Date().toISOString() } }),
    ]);
    if (founder.length) console.log(`Founder removed from Core Committee cards; ${rest.length} core committee members`);
  }

  // One-time update: photo and bio for Mrs. Deepti Wakade (from her profile poster). Fills only empty fields.
  const DEEPTI_FLAG = "teamDeeptiProfile2026";
  if (!(await prisma.setting.findUnique({ where: { key: DEEPTI_FLAG } }))) {
    const deepti = await prisma.teamMember.findFirst({ where: { name: { contains: "Deepti", mode: "insensitive" } } });
    await prisma.$transaction([
      ...(deepti
        ? [
            prisma.teamMember.update({
              where: { id: deepti.id },
              data: {
                photoUrl: deepti.photoUrl || "/images/team/deepti-wakade.jpg",
                bio:
                  deepti.bio ||
                  "Founder & CEO of Nivi Creations, fashion educator and women empowerment advocate; G100 Nagpur City Chairperson.",
              },
            }),
          ]
        : []),
      prisma.setting.create({ data: { key: DEEPTI_FLAG, value: new Date().toISOString() } }),
    ]);
    if (deepti) console.log("Deepti Wakade profile photo and bio added");
  }

  // One-time update: the founder's designation is "Founder" (was "Founder & Director"). Editable in Admin → Founder, team & stories.
  const FOUNDER_ROLE_FLAG = "founderRoleFounder2026";
  if (!(await prisma.setting.findUnique({ where: { key: FOUNDER_ROLE_FLAG } }))) {
    const row = await prisma.setting.findUnique({ where: { key: "content" } });
    let changed = false;
    if (row) {
      try {
        const content = JSON.parse(row.value) as { founder?: { role?: string } };
        if (content.founder?.role === "Founder & Director") {
          content.founder.role = "Founder";
          await prisma.setting.update({ where: { key: "content" }, data: { value: JSON.stringify(content) } });
          changed = true;
        }
      } catch {
        // content not readable: leave it, the admin can edit it
      }
    }
    await prisma.setting.create({ data: { key: FOUNDER_ROLE_FLAG, value: new Date().toISOString() } });
    if (changed) console.log("Founder designation set to Founder");
  }

  // One-time update: shorter bio for Mrs. Deepti Wakade, so her card matches the others. Only replaces the earlier long text.
  const DEEPTI_SHORT_FLAG = "teamDeeptiShortBio2026";
  if (!(await prisma.setting.findUnique({ where: { key: DEEPTI_SHORT_FLAG } }))) {
    const longBio =
      "Founder & CEO of Nivi Creations — fashion educator, academic administrator and women empowerment advocate with 15+ years in fashion education and entrepreneurship. G100 Nagpur City Chairperson and WICCI National Council Leader; honoured with the Dr. A.P.J. Abdul Kalam Award (2022) and the Mother Teresa Nari Samman (2024).";
    const res = await prisma.teamMember.updateMany({ where: { bio: longBio }, data: { bio: "Founder & CEO of Nivi Creations, fashion educator and women empowerment advocate; G100 Nagpur City Chairperson." } });
    await prisma.setting.create({ data: { key: DEEPTI_SHORT_FLAG, value: new Date().toISOString() } });
    if (res.count) console.log("Deepti Wakade bio shortened");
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
