import type { Metadata } from "next";
import { FileCheck2, Landmark, MapPin } from "lucide-react";
import Image from "@/components/site/smart-image";
import { PageHero, TeamGrid, CtaBand } from "@/components/site/blocks";
import { FounderSpotlight, JourneyTimeline } from "@/components/site/story";
import { SectionHeading } from "@/components/site/section-heading";
import { VisionMission } from "@/components/site/vision-mission";
import { Reveal } from "@/components/site/motion";
import { getSite } from "@/lib/api";
import { ORG } from "@/lib/content";

export const metadata: Metadata = { title: "About Us" };
export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const site = await getSite();
  const { settings, content } = site;
  const { about, brand } = content;

  return (
    <>
      <PageHero eyebrow="About us" title={about.heroTitle} text={brand.about} image={about.heroImage} />

      <section className="container-page grid items-center gap-14 py-20 sm:py-24 lg:grid-cols-2">
        <Reveal className="flex flex-col gap-5 text-lg text-muted-foreground">
          <SectionHeading align="left" eyebrow="Our story" title={about.storyTitle} />
          <p className="whitespace-pre-line">{about.story}</p>
          <p className="font-serif text-2xl text-forest-800 italic">“{brand.hinglish}”</p>
        </Reveal>
        {about.storyImage && (
          <Reveal delay={0.1} className="relative aspect-[3/2] overflow-hidden rounded-3xl">
            <Image src={about.storyImage} alt="" fill sizes="(min-width:1024px) 560px, 100vw" className="object-cover" />
          </Reveal>
        )}
      </section>

      <FounderSpotlight founder={content.founder} message={settings.directorMessage} />

      <section className="container-page flex flex-col gap-10 py-20 sm:py-24">
        <SectionHeading eyebrow="What we stand for" title={content.visionMission.title} />
        <VisionMission vision={content.visionMission.vision} mission={content.visionMission.mission} />
      </section>

      {content.journey.items.length > 0 && (
        <section className="bg-lavender-50 py-20 sm:py-24">
          <div className="container-page flex flex-col gap-14">
            <SectionHeading eyebrow={content.journey.eyebrow} title={content.journey.title} />
            <JourneyTimeline items={content.journey.items} />
          </div>
        </section>
      )}

      <section className="container-page flex flex-col gap-12 py-20 sm:py-24">
        <SectionHeading eyebrow={content.team.eyebrow} title={content.team.title} />
        <TeamGrid team={site.team} />
      </section>

      <section className="bg-white py-20 sm:py-24">
        <div className="container-page flex flex-col gap-12">
          <SectionHeading eyebrow="Transparency" title="Registered & recognised" text={`${ORG.legalName} is a registered not-for-profit company.`} />
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { icon: Landmark, title: "Section 8 Company", text: `Incorporated on ${ORG.incorporated} under the Companies Act, 2013 (Ministry of Corporate Affairs).`, value: `CIN: ${settings.cin}` },
              { icon: FileCheck2, title: "NGO DARPAN (NITI Aayog)", text: "Registered on the national NGO DARPAN portal. Sectors: Women’s Development & Empowerment, Aged/Elderly.", value: `ID: ${settings.darpan}` },
              { icon: MapPin, title: "Registered office", text: settings.address, value: brand.city },
            ].map(({ icon: Icon, title, text, value }) => (
              <Reveal key={title} className="flex flex-col gap-4 rounded-3xl border bg-white p-7">
                <span className="grid size-12 place-items-center rounded-full bg-primary text-white">
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="text-2xl font-semibold">{title}</h3>
                <p className="text-muted-foreground">{text}</p>
                <p className="mt-auto font-extrabold break-all text-primary">{value}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand whatsappNumber={settings.whatsappNumber} cta={content.cta} />
    </>
  );
}
