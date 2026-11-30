import type { Metadata } from "next";
import { PageHero, CtaBand } from "@/components/site/blocks";
import { PressGrid, Voices } from "@/components/site/story";
import { SectionHeading } from "@/components/site/section-heading";
import { getSite } from "@/lib/api";

export const metadata: Metadata = { title: "In the News" };
export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const { settings, content } = await getSite();
  const { press, voices } = content;
  return (
    <>
      <PageHero
        eyebrow="In the news"
        title={press.pageTitle}
        text={press.pageText}
        image={press.pageImage}
      />
      <section className="container-page py-20 sm:py-24">
        <PressGrid items={press.items} />
      </section>
      <section className="bg-primary py-20 text-white sm:py-24">
        <div className="container-page flex flex-col gap-12">
          <SectionHeading tone="dark" eyebrow={voices.eyebrow} title={voices.title} text={voices.note} />
          <Voices items={voices.items} />
        </div>
      </section>
      <CtaBand whatsappNumber={settings.whatsappNumber} cta={content.cta} />
    </>
  );
}
