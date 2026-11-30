import type { Metadata } from "next";
import { PageHero, ActivitiesGrid, WhyJoin, CtaBand } from "@/components/site/blocks";
import { SectionHeading } from "@/components/site/section-heading";
import { getSite } from "@/lib/api";

export const metadata: Metadata = { title: "Activities" };
export const dynamic = "force-dynamic";

export default async function ActivitiesPage() {
  const { settings, content } = await getSite();
  const { activities } = content;
  return (
    <>
      <PageHero
        eyebrow="Monthly activities"
        title={activities.pageTitle}
        text={activities.pageText}
        image={activities.pageImage}
      />
      <section className="container-page flex flex-col gap-12 py-24">
        <SectionHeading eyebrow="What we do" title={activities.title} />
        <ActivitiesGrid items={activities.items} detailed />
      </section>
      <WhyJoin section={content.whyJoin} />
      <CtaBand whatsappNumber={settings.whatsappNumber} cta={content.cta} />
    </>
  );
}
