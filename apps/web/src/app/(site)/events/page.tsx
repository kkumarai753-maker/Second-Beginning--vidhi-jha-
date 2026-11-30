import type { Metadata } from "next";
import { CalendarHeart } from "lucide-react";
import { PageHero, CtaBand } from "@/components/site/blocks";
import { EventCard } from "@/components/site/events";
import { getSite } from "@/lib/api";

export const metadata: Metadata = { title: "Events" };
export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const site = await getSite();
  return (
    <>
      <PageHero
        eyebrow="Upcoming events"
        title={site.content.events.title}
        text={site.content.events.pageText}
        image={site.content.events.pageImage}
      />
      <section className="container-page py-24">
        {site.events.length ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {site.events.map((e) => (
              <EventCard key={e.id} event={e} whatsappNumber={site.settings.whatsappNumber} />
            ))}
          </div>
        ) : (
          <div className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-3xl border bg-white p-10 text-center">
            <CalendarHeart className="size-12 text-plum-700" aria-hidden />
            <h2 className="text-3xl font-semibold text-primary">New events coming soon</h2>
            <p className="text-muted-foreground">Join the community or message us on WhatsApp to hear about the next meet-up first.</p>
          </div>
        )}
      </section>
      <CtaBand whatsappNumber={site.settings.whatsappNumber} cta={site.content.cta} />
    </>
  );
}
