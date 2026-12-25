import type { Metadata } from "next";
import { FileCheck2, Landmark, MapPin, Quote } from "lucide-react";
import Image from "@/components/site/smart-image";
import { PageHero, TeamSection, CtaBand } from "@/components/site/blocks";
import { FounderSpotlight, JourneyTimeline } from "@/components/site/story";
import { SectionHeading } from "@/components/site/section-heading";
import { VisionMission } from "@/components/site/vision-mission";
import { Reveal, RevealItem, Stagger } from "@/components/site/motion";
import { getSite } from "@/lib/api";
import { ORG, iconFor } from "@/lib/content";

export const metadata: Metadata = { title: "About Us" };
export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const site = await getSite();
  const { settings, content } = site;
  const { about, brand } = content;

  return (
    <>
      <PageHero eyebrow="About us" title={about.heroTitle} text={brand.about} motto={brand.motto} image={about.heroImage} />

      <section className="container-page grid items-center gap-14 py-20 sm:py-24 lg:grid-cols-2">
        <Reveal className="flex flex-col gap-5 text-lg text-muted-foreground">
          <SectionHeading align="left" eyebrow="Our story" title={about.storyTitle} />
          <p className="whitespace-pre-line">{about.story}</p>
        </Reveal>
        {about.storyImage && (
          <Reveal delay={0.1} className="relative aspect-[3/2] overflow-hidden rounded-3xl">
            <Image src={about.storyImage} alt="" fill sizes="(min-width:1024px) 560px, 100vw" className="object-cover" />
          </Reveal>
        )}
      </section>

      <FounderSpotlight founder={content.founder} message={settings.directorMessage} />
      <TeamSection team={site.team} heading={content.team} />

      <section className="container-page flex flex-col gap-10 py-20 sm:py-24">
        <SectionHeading eyebrow="What we stand for" title={content.visionMission.title} />
        <VisionMission vision={content.visionMission.vision} visionText={content.visionMission.visionText} missionText={content.visionMission.missionText} mission={content.visionMission.mission} />
      </section>

      {about.whatWeDo.length > 0 && (
        <section className="bg-white py-20 sm:py-24">
          <div className="container-page flex flex-col gap-12">
            <SectionHeading eyebrow={about.whatWeDoEyebrow} title={about.whatWeDoTitle} />
            <Stagger className="flex flex-wrap justify-center gap-5" gap={0.05}>
              {about.whatWeDo.map(({ title, text, icon }, i) => {
                const Icon = iconFor(icon);
                return (
                  <RevealItem
                    key={`${title}-${i}`}
                    className="flex w-full flex-col gap-4 rounded-3xl border bg-background p-7 sm:w-[calc(50%-0.7rem)] lg:w-[calc(25%-0.95rem)]"
                  >
                    <span className="flex items-center gap-3">
                      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-forest-800 text-white">
                        <Icon className="size-6" aria-hidden />
                      </span>
                      <span className="font-serif text-3xl font-semibold text-lavender-300">{String(i + 1).padStart(2, "0")}</span>
                    </span>
                    <h3 className="text-xl leading-snug font-semibold text-primary">{title}</h3>
                    <p className="text-muted-foreground">{text}</p>
                  </RevealItem>
                );
              })}
            </Stagger>
          </div>
        </section>
      )}

      {(about.beliefTitle || about.belief) && (
        <section className="bg-primary py-20 text-white sm:py-24">
          <Reveal className="container-page flex max-w-4xl flex-col items-center gap-6 text-center">
            <p className="eyebrow text-lavender-300">Our belief</p>
            <h2 className="text-4xl leading-tight font-semibold sm:text-5xl">{about.beliefTitle}</h2>
            {about.belief && <p className="text-xl text-lavender-100">{about.belief}</p>}
            {about.beliefQuote && (
              <p className="flex gap-3 text-left font-serif text-2xl text-lavender-300 italic">
                <Quote className="size-7 shrink-0" aria-hidden />
                {about.beliefQuote}
              </p>
            )}
          </Reveal>
        </section>
      )}

      {content.journey.items.length > 0 && (
        <section className="bg-lavender-50 py-20 sm:py-24">
          <div className="container-page flex flex-col gap-14">
            <SectionHeading eyebrow={content.journey.eyebrow} title={content.journey.title} />
            <JourneyTimeline items={content.journey.items} />
          </div>
        </section>
      )}

      <section className="bg-white py-20 sm:py-24">
        <div className="container-page flex flex-col gap-12">
          <SectionHeading eyebrow={about.identityTitle || "Transparency"} title="Registered & recognised" text={about.identity || `${ORG.legalName} is a registered non-profit organisation.`} />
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

      {(about.joinTitle || about.joinText) && (
        <section className="bg-lavender-50 py-20 sm:py-24">
          <Reveal className="container-page flex max-w-4xl flex-col items-center gap-6 text-center">
            <h2 className="text-4xl leading-tight font-semibold text-primary sm:text-5xl">{about.joinTitle}</h2>
            {about.joinText.split(/\n\s*\n/).map((para, i) => (
              <p key={i} className={i === 0 ? "text-lg text-muted-foreground" : "font-serif text-2xl leading-snug text-primary"}>
                {para}
              </p>
            ))}
            {about.closing.length > 0 && (
              <div className="mt-4 flex flex-col gap-2 border-t pt-8">
                <p className="font-serif text-3xl font-semibold tracking-wide text-primary">{brand.name.toUpperCase()}</p>
                {about.closing.map((line, i) => (
                  <p key={i} className={i === 0 ? "font-semibold text-forest-800" : "eyebrow text-plum-700"}>
                    {line}
                  </p>
                ))}
              </div>
            )}
          </Reveal>
        </section>
      )}

      <CtaBand whatsappNumber={settings.whatsappNumber} cta={content.cta} />
    </>
  );
}
