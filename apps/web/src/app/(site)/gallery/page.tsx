import type { Metadata } from "next";
import { PageHero, CtaBand } from "@/components/site/blocks";
import { Gallery } from "@/components/site/gallery";
import { getSite } from "@/lib/api";

export const metadata: Metadata = { title: "Gallery" };
export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const site = await getSite();
  return (
    <>
      <PageHero eyebrow="Gallery" title={site.content.gallerySection.title} text="Tap any photo or video to see it larger." />
      <section className="container-page py-24">
        <Gallery images={site.gallery} layout="grid" />
      </section>
      <CtaBand whatsappNumber={site.settings.whatsappNumber} cta={site.content.cta} />
    </>
  );
}
