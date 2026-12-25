import Link from "next/link";
import { ArrowRight, BadgeCheck } from "lucide-react";
import Image from "@/components/site/smart-image";
import { HeroVideo } from "@/components/site/hero-video";
import { StatsBand } from "@/components/site/stats-band";
import { SectionHeading } from "@/components/site/section-heading";
import { VisionMission } from "@/components/site/vision-mission";
import { EventCard } from "@/components/site/events";
import { Gallery } from "@/components/site/gallery";
import { Reveal } from "@/components/site/motion";
import { ActivitiesGrid, Benefits, CtaBand, JoinSteps, TeamSection, Testimonials, WhyJoin } from "@/components/site/blocks";
import { FounderSpotlight, JourneyTimeline, NewsTeaser, VideoShowcase, Voices } from "@/components/site/story";
import { ContactForm } from "@/components/site/contact-form";
import { Button } from "@/components/ui/button";
import { getSite, type SiteData } from "@/lib/api";

export const dynamic = "force-dynamic";

/** Each homepage section; the order and visibility come from Admin → Homepage layout. */
const SECTIONS: Record<string, (site: SiteData) => React.ReactNode> = {
  stats: ({ content }) => <StatsBand items={content.stats.items} />,

  welcome: ({ content: { welcome } }) => (
    <section className="container-page grid items-center gap-14 py-20 sm:py-24 lg:grid-cols-2">
      <Reveal className="relative pb-8 sm:pb-0">
        <div className="relative aspect-[3/2] overflow-hidden rounded-3xl bg-lavender-100">
          {welcome.image && <Image src={welcome.image} alt="" fill sizes="(min-width:1024px) 560px, 100vw" className="object-cover" />}
        </div>
        {welcome.smallImage && (
          <div className="absolute -right-2 -bottom-2 w-44 overflow-hidden rounded-2xl border-[6px] border-background shadow-xl sm:-right-4 sm:-bottom-10 sm:w-60">
            <div className="relative aspect-[16/10]">
              <Image src={welcome.smallImage} alt="" fill sizes="240px" className="object-cover" />
            </div>
          </div>
        )}
      </Reveal>
      <div className="flex flex-col gap-6">
        <SectionHeading align="left" eyebrow={welcome.eyebrow} title={welcome.title} />
        <Reveal delay={0.1} className="flex flex-col gap-6">
          <p className="text-lg whitespace-pre-line text-muted-foreground">{welcome.text}</p>
          {welcome.badges.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {welcome.badges.map((t, i) => (
                <li key={`${t}-${i}`} className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 font-bold text-primary">
                  <BadgeCheck className="size-4 text-forest-800" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          )}
          <div>
            <Button asChild variant="outline">
              <Link href="/about">
                More about us <ArrowRight />
              </Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  ),

  // The Core Committee and Executive Committee are shown right under the founder.
  founder: ({ content, settings, team }) => (
    <>
      <FounderSpotlight founder={content.founder} message={settings.directorMessage} />
      <TeamSection team={team} heading={content.team} />
    </>
  ),

  visionMission: ({ content: { visionMission } }) => (
    <section className="container-page flex flex-col gap-10 py-20 sm:py-24">
      <SectionHeading eyebrow="What we stand for" title={visionMission.title} />
      <VisionMission vision={visionMission.vision} visionText={visionMission.visionText} missionText={visionMission.missionText} mission={visionMission.mission} />
    </section>
  ),

  journey: ({ content: { journey } }) =>
    journey.items.length > 0 && (
      <section className="bg-lavender-50 py-20 sm:py-24">
        <div className="container-page flex flex-col gap-14">
          <SectionHeading eyebrow={journey.eyebrow} title={journey.title} text={journey.text} />
          <JourneyTimeline items={journey.items} />
        </div>
      </section>
    ),

  videos: ({ content: { videos } }) =>
    videos.items.length > 0 && (
      <section className="container-page flex flex-col gap-12 py-20 sm:py-24">
        <SectionHeading eyebrow={videos.eyebrow} title={videos.title} />
        <VideoShowcase items={videos.items} />
      </section>
    ),

  whyJoin: ({ content }) => <WhyJoin section={content.whyJoin} />,

  activities: ({ content: { activities } }) => (
    <section className="container-page flex flex-col gap-12 py-20 sm:py-24">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading align="left" eyebrow={activities.eyebrow} title={activities.title} />
        <Button asChild variant="outline">
          <Link href="/activities">
            All activities <ArrowRight />
          </Link>
        </Button>
      </div>
      <ActivitiesGrid items={activities.items} />
    </section>
  ),

  events: ({ events, content, settings }) =>
    events.length > 0 && (
      <section className="bg-white py-20 sm:py-24">
        <div className="container-page flex flex-col gap-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading align="left" eyebrow={content.events.eyebrow} title={content.events.title} />
            <Button asChild variant="outline">
              <Link href="/events">
                View all events <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.slice(0, 3).map((e) => (
              <EventCard key={e.id} event={e} whatsappNumber={settings.whatsappNumber} />
            ))}
          </div>
        </div>
      </section>
    ),

  press: ({ content: { press } }) =>
    press.items.length > 0 && (
      <section className="container-page flex flex-col gap-12 py-20 sm:py-24">
        <SectionHeading eyebrow={press.eyebrow} title={press.title} text={press.text} />
        <NewsTeaser items={press.items} />
      </section>
    ),

  voices: ({ content: { voices } }) =>
    voices.items.length > 0 && (
      <section className="bg-primary py-20 text-white sm:py-24">
        <div className="container-page flex flex-col gap-12">
          <SectionHeading tone="dark" eyebrow={voices.eyebrow} title={voices.title} text={voices.note} />
          <Voices items={voices.items} />
        </div>
      </section>
    ),

  membership: ({ content: { membership }, settings }) => (
    <section className="container-page flex flex-col gap-12 py-20 sm:py-24">
      <SectionHeading eyebrow={membership.eyebrow} title={membership.title} />
      <Benefits items={membership.benefits} />
      <JoinSteps fee={settings.membershipFee} title={membership.stepsTitle} steps={membership.steps} />
    </section>
  ),

  gallery: ({ gallery, content }) =>
    gallery.length > 0 && (
      <section className="bg-white py-20 sm:py-24">
        <div className="container-page flex flex-col gap-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading align="left" eyebrow={content.gallerySection.eyebrow} title={content.gallerySection.title} />
            <Button asChild variant="outline">
              <Link href="/gallery">
                Open gallery <ArrowRight />
              </Link>
            </Button>
          </div>
          <Gallery images={gallery.slice(0, 4)} />
        </div>
      </section>
    ),

  // Only used when the founder section is hidden; otherwise the team already appears under the founder.
  team: ({ team, content, layout }) =>
    !layout.home.some((s) => s.key === "founder" && s.visible) && <TeamSection team={team} heading={content.team} />,

  testimonials: ({ testimonials }) => <Testimonials items={testimonials} />,

  cta: ({ content, settings }) => <CtaBand whatsappNumber={settings.whatsappNumber} cta={content.cta} />,

  contact: ({ content: { contact }, settings }) => (
    <section className="bg-forest-800 py-20 text-white sm:py-24">
      <div className="container-page grid gap-12 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <SectionHeading align="left" tone="dark" eyebrow={contact.eyebrow} title={contact.title} text={contact.text} />
          <div className="flex flex-col gap-2 text-lg">
            {contact.contactName && <p className="font-bold">Contact: {contact.contactName}</p>}
            {settings.phone && (
              <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="w-fit font-bold underline-offset-4 hover:underline">
                {settings.phone}
              </a>
            )}
            <a href={`mailto:${settings.email}`} className="w-fit font-bold break-all underline-offset-4 hover:underline">
              {settings.email}
            </a>
            <p className="text-forest-100">{settings.address}</p>
          </div>
        </div>
        <ContactForm whatsappNumber={settings.whatsappNumber} />
      </div>
    </section>
  ),
};

export default async function HomePage() {
  const site = await getSite();
  return (
    <>
      <HeroVideo whatsappNumber={site.settings.whatsappNumber} hero={site.content.hero} brand={site.content.brand} />
      {site.layout.home
        .filter((s) => s.visible && SECTIONS[s.key])
        .map((s) => (
          <div key={s.key} id={`section-${s.key}`}>
            {SECTIONS[s.key](site)}
          </div>
        ))}
    </>
  );
}
