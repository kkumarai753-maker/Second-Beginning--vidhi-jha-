import type { Metadata } from "next";
import { PageHero, CtaBand } from "@/components/site/blocks";
import { PressGrid, Voices } from "@/components/site/story";
import { SectionHeading } from "@/components/site/section-heading";
import { getSite } from "@/lib/api";

export const metadata: Metadata = { title: "In the News" };
export const revalidate = 60;

export default async function NewsPage() {
  const { settings } = await getSite();
  return (
    <>
      <PageHero
        eyebrow="In the news"
        title="Our story, in Nagpur’s newspapers"
        text="Hindi, Marathi and English newspapers covered our launch, Meri Kahani Meri Zubani and Finding Her Voice. Tap a clipping to read it."
        image="/press/proud-moment-collage.jpg"
      />
      <section className="container-page py-20 sm:py-24">
        <PressGrid />
      </section>
      <section className="bg-primary py-20 text-white sm:py-24">
        <div className="container-page flex flex-col gap-12">
          <SectionHeading tone="dark" eyebrow="Words that inspired us" title="What our guests said" text="As reported in the newspapers (paraphrased)." />
          <Voices />
        </div>
      </section>
      <CtaBand whatsappNumber={settings.whatsappNumber} />
    </>
  );
}
