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

  // One-time update: About Us and organisation description replaced with the text the client sent (Dec 2026).
  // Only these fields are overwritten; photos and every other section keep what was saved. All of it stays editable in Admin → Website editor.
  const CLIENT_ABOUT_FLAG = "aboutClientCopy2026";
  if (!(await prisma.setting.findUnique({ where: { key: CLIENT_ABOUT_FLAG } }))) {
    const patch: Record<string, Record<string, unknown>> = {
    "brand": {
      "about": "Second Beginning is a women-led social empowerment initiative based in Nagpur, Maharashtra, created with a powerful belief: every woman deserves the opportunity to rediscover herself, pursue her dreams and celebrate life at every age.",
      "motto": "नई सोच • नई पहचान • नई उड़ान"
    },
    "hero": {
      "text": "Life after 50 is not an ending. It’s a new beginning. Every woman deserves the opportunity to rediscover herself, pursue her dreams and celebrate life at every age."
    },
    "welcome": {
      "title": "Life after 50 is not an ending. It’s a new beginning.",
      "text": "Second Beginning believes that a woman’s life does not stop after fulfilling her responsibilities towards her family, children and society. After years of dedicating themselves to others, women deserve an opportunity to rediscover their own identity.\n\nनई सोच • नई पहचान • नई उड़ान\nAge is just a number. Every woman deserves a new beginning."
    },
    "founder": {
      "eyebrow": "Our founder",
      "title": "Mrs. Vidhi Jha",
      "summary": "Second Beginning is founded on the vision and initiative of Mrs. Vidhi Jha, who believes that every woman deserves recognition, companionship, opportunities and a platform to rediscover her individuality.\n\nHer vision is to create more than a community — a supportive ecosystem where women inspire women, celebrate achievements, share knowledge and move forward together.\n\nThrough Second Beginning, she aims to transform the perception of life after 50 from a phase of slowing down into an exciting opportunity for growth, contribution and new possibilities."
    },
    "visionMission": {
      "vision": "To create an inclusive, vibrant and empowering community where women can live their second innings with dignity, confidence, independence and purpose.",
      "visionText": "We envision a society where women are not defined by their age, but recognised for their wisdom, capabilities, experiences and limitless potential.",
      "missionText": "To empower women through meaningful opportunities, lifelong learning, social engagement, health awareness, financial literacy, entrepreneurship and community participation.\n\nWe aim to build a supportive environment where women connect, inspire one another, discover new possibilities and continue contributing meaningfully to society.",
      "mission": []
    },
    "about": {
      "heroTitle": "Life after 50 is not an ending. It’s a new beginning.",
      "storyTitle": "Who we are",
      "story": "Founded by Mrs. Vidhi Jha, Second Beginning was launched on 2 August 2026 with a vision to bring women aged 50 and above together on a common platform of friendship, learning, confidence, independence and personal growth.\n\nWe recognise that after years of dedicating themselves to family, relationships and responsibilities, many women reach a stage in life when they deserve to rediscover their own identity, interests, ambitions and aspirations.\n\nSecond Beginning is that platform — a place where age is never a limitation, experience is celebrated as strength, and every woman is encouraged to write a new chapter of her life.",
      "whatWeDoEyebrow": "Second Beginning",
      "whatWeDoTitle": "What we do",
      "whatWeDo": [
        {
          "title": "Social Connection & Friendship",
          "text": "Creating opportunities for women to build meaningful friendships, share experiences, overcome isolation and develop a strong support network.",
          "icon": "heart-handshake"
        },
        {
          "title": "Health & Wellness",
          "text": "Promoting physical fitness, mental well-being, emotional health, healthy ageing and awareness through expert sessions and wellness activities.",
          "icon": "heart-pulse"
        },
        {
          "title": "Learning & Personal Development",
          "text": "Encouraging lifelong learning, personality development, communication skills, digital awareness and new experiences.",
          "icon": "graduation-cap"
        },
        {
          "title": "Entrepreneurship & Financial Independence",
          "text": "Supporting women entrepreneurs, aspiring business owners and professionals through networking, business opportunities, financial awareness and collaborative initiatives.",
          "icon": "briefcase"
        },
        {
          "title": "Talent, Culture & Creativity",
          "text": "Providing platforms to celebrate individual talents through fashion shows, competitions, cultural programmes, creative activities and entertainment.",
          "icon": "palette"
        },
        {
          "title": "Travel, Recreation & Celebration",
          "text": "Organising social gatherings, excursions, celebrations and recreational activities that bring happiness, confidence and togetherness.",
          "icon": "tree-palm"
        },
        {
          "title": "Community Development & Social Impact",
          "text": "Extending our efforts beyond our members through inclusive initiatives, awareness programmes, skill development and opportunities that contribute to women’s empowerment and society.",
          "icon": "hand-heart"
        }
      ],
      "beliefTitle": "50 is not a full stop. It is a new chapter.",
      "belief": "A woman can learn again, earn again, dream again, build friendships again, start a business, discover a talent and find a new purpose at any stage of life.",
      "beliefQuote": "We don’t just encourage women to grow older gracefully; we encourage them to grow stronger, happier, healthier and more confidently.",
      "identityTitle": "Our identity",
      "identity": "Second Beginning is a registered non-profit organisation working towards women’s development and empowerment, with its foundation in Nagpur, Maharashtra. We believe in collective strength, meaningful relationships, equal opportunities and positive social change.",
      "joinTitle": "Join the movement",
      "joinText": "Whether you wish to make new friends, learn something new, explore entrepreneurship, showcase your talent, travel, improve your well-being or simply rediscover yourself, Second Beginning welcomes you.\n\nBecause your dreams don’t retire. Your identity doesn’t fade. And your best chapter may still be waiting to begin.",
      "closing": [
        "A Community of Women. A Celebration of Life. A Movement of Empowerment.",
        "Together We Connect. Together We Grow. Together We Shine."
      ]
    }
  };
    const row = await prisma.setting.findUnique({ where: { key: "content" } });
    if (row) {
      try {
        const content = JSON.parse(row.value) as Record<string, Record<string, unknown> | undefined>;
        for (const [section, fields] of Object.entries(patch)) {
          // A section that was never saved already shows the new defaults.
          if (content[section] && typeof content[section] === "object") content[section] = { ...content[section], ...fields };
        }
        await prisma.setting.update({ where: { key: "content" }, data: { value: JSON.stringify(content) } });
        console.log("About Us text updated from the client's copy");
      } catch {
        // content not readable: leave it, the admin can edit it
      }
    }
    await prisma.setting.create({ data: { key: CLIENT_ABOUT_FLAG, value: new Date().toISOString() } });
  }

  // One-time update: the Cooking Competition video the client sent goes first in the gallery.
  const COOKING_VIDEO_FLAG = "galleryCookingVideo2026";
  if (!(await prisma.setting.findUnique({ where: { key: COOKING_VIDEO_FLAG } }))) {
    const url = "/videos/cooking-competition-2026.mp4";
    if (!(await prisma.galleryImage.findFirst({ where: { url } }))) {
      const first = await prisma.galleryImage.aggregate({ _min: { order: true } });
      await prisma.galleryImage.create({ data: { url, caption: "Cooking Competition of Nagpur 2026", order: (first._min.order ?? 1) - 1 } });
      console.log("Cooking Competition video added to the gallery");
    }
    await prisma.setting.create({ data: { key: COOKING_VIDEO_FLAG, value: new Date().toISOString() } });
  }

  // One-time update: new photos for the home page welcome section (each only if the old default photo is still there).
  const WELCOME_PHOTO_FLAG = "welcomeGroupPhoto2026";
  if (!(await prisma.setting.findUnique({ where: { key: WELCOME_PHOTO_FLAG } }))) {
    const row = await prisma.setting.findUnique({ where: { key: "content" } });
    if (row) {
      try {
        const content = JSON.parse(row.value) as { welcome?: { image?: string; smallImage?: string } };
        const w = content.welcome;
        if (w) {
          let changed = false;
          if (!w.image || w.image === "/images/core-committee-award.jpg") (w.image = "/images/group-ips-felicitation.jpg"), (changed = true);
          if (!w.smallImage || w.smallImage === "/images/lamp-lighting.jpg") (w.smallImage = "/images/lamp-lighting-felicitation.jpg"), (changed = true);
          if (changed) {
            await prisma.setting.update({ where: { key: "content" }, data: { value: JSON.stringify(content) } });
            console.log("Home welcome photos updated");
          }
        }
      } catch {
        // content not readable: leave it, the admin can edit it
      }
    }
    await prisma.setting.create({ data: { key: WELCOME_PHOTO_FLAG, value: new Date().toISOString() } });
  }

  // One-time update: say "non-profit organisation" everywhere (client's wording) and drop the three welcome badges.
  const NON_PROFIT_FLAG = "wordingNonProfit2026";
  if (!(await prisma.setting.findUnique({ where: { key: NON_PROFIT_FLAG } }))) {
    const reword = (t: string) =>
      t
        .replace(/not[-\s]for[-\s]profit (initiative|company|organi[sz]ation)/gi, "non-profit organisation")
        .replace(/\(not[-\s]for[-\s]profit\)/gi, "(non-profit organisation)")
        .replace(/not[-\s]for[-\s]profit/gi, "non-profit");
    for (const row of await prisma.setting.findMany()) {
      let value = reword(row.value);
      if (row.key === "content") {
        try {
          const content = JSON.parse(value) as { welcome?: { badges?: string[] } };
          if (content.welcome) content.welcome.badges = [];
          value = JSON.stringify(content);
        } catch {
          // content not readable: keep the reworded text only
        }
      }
      if (value !== row.value) await prisma.setting.update({ where: { key: row.key }, data: { value } });
    }
    await prisma.setting.create({ data: { key: NON_PROFIT_FLAG, value: new Date().toISOString() } });
    console.log("Wording set to non-profit organisation; welcome badges removed");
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
