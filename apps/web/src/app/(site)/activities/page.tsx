import type { Metadata } from "next";
import { PageHero, ActivitiesGrid, WhyJoin, CtaBand } from "@/components/site/blocks";
import { SectionHeading } from "@/components/site/section-heading";
import { getSite } from "@/lib/api";

export const metadata: Metadata = { title: "Activities" };
export const revalidate = 60;

export default async function ActivitiesPage() {
  const { settings } = await getSite();
  return (
    <>
      <PageHero
        eyebrow="Monthly activities"
        title="Something joyful, every single month"
        text="From chai-and-chat networking meets to yoga, workshops, festivals and trips — there is always something to look forward to."
        image="/images/joyful-moments.jpg"
      />
      <section className="container-page flex flex-col gap-12 py-24">
        <SectionHeading eyebrow="What we do" title="Ten ways to connect, learn and celebrate" />
        <ActivitiesGrid detailed />
      </section>
      <WhyJoin />
      <CtaBand whatsappNumber={settings.whatsappNumber} />
    </>
  );
}
