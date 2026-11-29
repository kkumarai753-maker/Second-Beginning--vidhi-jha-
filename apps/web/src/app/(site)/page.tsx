import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck } from "lucide-react";
import { HeroVideo } from "@/components/site/hero-video";
import { StatsBand } from "@/components/site/stats-band";
import { SectionHeading } from "@/components/site/section-heading";
import { VisionMission } from "@/components/site/vision-mission";
import { EventCard } from "@/components/site/events";
import { Gallery } from "@/components/site/gallery";
import { Reveal } from "@/components/site/motion";
import { ActivitiesGrid, Benefits, CtaBand, JoinSteps, TeamGrid, Testimonials, WhyJoin } from "@/components/site/blocks";
import { FounderSpotlight, JourneyTimeline, NewsTeaser, VideoShowcase, Voices } from "@/components/site/story";
import { ContactForm } from "@/components/site/contact-form";
import { Button } from "@/components/ui/button";
import { getSite } from "@/lib/api";
import { ORG } from "@/lib/content";

export const revalidate = 60;

export default async function HomePage() {
  const site = await getSite();
  const { settings } = site;

  return (
    <>
      <HeroVideo whatsappNumber={settings.whatsappNumber} />
      <StatsBand />

      {/* Welcome */}
      <section className="container-page grid items-center gap-14 py-20 sm:py-24 lg:grid-cols-2">
        <Reveal className="relative pb-8 sm:pb-0">
          <div className="relative aspect-[3/2] overflow-hidden rounded-3xl">
            <Image src="/images/core-committee-award.jpg" alt="The Second Beginning core committee in sarees, holding an award" fill sizes="(min-width:1024px) 560px, 100vw" className="object-cover" />
          </div>
          <div className="absolute -right-2 -bottom-2 w-44 overflow-hidden rounded-2xl border-[6px] border-background shadow-xl sm:-right-4 sm:-bottom-10 sm:w-60">
            <div className="relative aspect-[16/10]">
              <Image src="/images/lamp-lighting.jpg" alt="" fill sizes="240px" className="object-cover" />
            </div>
          </div>
        </Reveal>
        <div className="flex flex-col gap-6">
          <SectionHeading align="left" eyebrow="Welcome to Second Beginning" title="Life after 50 is not an ending. It’s a second beginning." />
          <Reveal delay={0.1} className="flex flex-col gap-6">
            <p className="text-lg text-muted-foreground">
              {ORG.about} Founded by Vidhi Jha and launched on {ORG.launched}, we are a registered not-for-profit in Nagpur working for women’s
              development and empowerment.
            </p>
            <ul className="flex flex-wrap gap-2">
              {[`Launched ${ORG.launched}`, "Section 8 not-for-profit", "NGO DARPAN registered"].map((t) => (
                <li key={t} className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 font-bold text-primary">
                  <BadgeCheck className="size-4 text-forest-800" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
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

      <FounderSpotlight message={settings.directorMessage} />

      <section className="container-page flex flex-col gap-10 py-20 sm:py-24">
        <SectionHeading eyebrow="What we stand for" title="Our vision & mission" />
        <VisionMission />
      </section>

      <section className="bg-lavender-50 py-20 sm:py-24">
        <div className="container-page flex flex-col gap-14">
          <SectionHeading eyebrow="Our journey so far" title="Every programme, a new beginning" text="Real moments from the first months of Second Beginning." />
          <JourneyTimeline />
        </div>
      </section>

      <section className="container-page flex flex-col gap-12 py-20 sm:py-24">
        <SectionHeading eyebrow="Watch" title="See the joy for yourself" />
        <VideoShowcase />
      </section>

      <WhyJoin />

      <section className="container-page flex flex-col gap-12 py-20 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading align="left" eyebrow="Monthly activities" title="Something to look forward to, every month" />
          <Button asChild variant="outline">
            <Link href="/activities">
              All activities <ArrowRight />
            </Link>
          </Button>
        </div>
        <ActivitiesGrid />
      </section>

      {site.events.length > 0 && (
        <section className="bg-white py-20 sm:py-24">
          <div className="container-page flex flex-col gap-12">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading align="left" eyebrow="Coming up" title="Come as a guest. Stay as a friend." />
              <Button asChild variant="outline">
                <Link href="/events">
                  View all events <ArrowRight />
                </Link>
              </Button>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {site.events.slice(0, 3).map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="container-page flex flex-col gap-12 py-20 sm:py-24">
        <SectionHeading eyebrow="In the news" title="Nagpur is talking about Second Beginning" text="Tap any clipping to read it." />
        <NewsTeaser />
      </section>

      <section className="bg-primary py-20 text-white sm:py-24">
        <div className="container-page flex flex-col gap-12">
          <SectionHeading tone="dark" eyebrow="Words that inspired us" title="What our guests told the women of Nagpur" text="As reported in the newspapers (paraphrased)." />
          <Voices />
        </div>
      </section>

      <section className="container-page flex flex-col gap-12 py-20 sm:py-24">
        <SectionHeading eyebrow="Benefits for members" title="More than a club. A circle of support." />
        <Benefits />
        <JoinSteps fee={settings.membershipFee} />
      </section>

      <section className="bg-white py-20 sm:py-24">
        <div className="container-page flex flex-col gap-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading align="left" eyebrow="Moments" title="Memories we’re making together" />
            <Button asChild variant="outline">
              <Link href="/gallery">
                Open gallery <ArrowRight />
              </Link>
            </Button>
          </div>
          <Gallery images={site.gallery.slice(0, 4)} />
        </div>
      </section>

      <section className="container-page flex flex-col gap-12 py-20 sm:py-24">
        <SectionHeading eyebrow="Our team" title="The women behind Second Beginning" />
        <TeamGrid team={site.team} />
      </section>

      <Testimonials items={site.testimonials} />

      <CtaBand whatsappNumber={settings.whatsappNumber} />

      <section className="bg-forest-800 py-20 text-white sm:py-24">
        <div className="container-page grid gap-12 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <SectionHeading align="left" tone="dark" eyebrow="Contact us" title="We’d love to meet you." text="Leave a message and our team will call you back. Or simply say hello on WhatsApp." />
            <div className="flex flex-col gap-2 text-lg">
              <p className="font-bold">Contact: Vidhi Jha</p>
              {settings.phone && (
                <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="w-fit font-bold underline-offset-4 hover:underline">
                  {settings.phone}
                </a>
              )}
              <a href={`mailto:${settings.email}`} className="w-fit break-all font-bold underline-offset-4 hover:underline">
                {settings.email}
              </a>
              <p className="text-forest-100">{settings.address}</p>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
