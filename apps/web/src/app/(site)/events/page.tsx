import type { Metadata } from "next";
import { CalendarHeart } from "lucide-react";
import { PageHero, CtaBand } from "@/components/site/blocks";
import { EventCard } from "@/components/site/events";
import { getSite } from "@/lib/api";

export const metadata: Metadata = { title: "Events" };
export const revalidate = 60;

export default async function EventsPage() {
  const site = await getSite();
  return (
    <>
      <PageHero
        eyebrow="Upcoming events"
        title="Come as a guest. Stay as a friend."
        text="Register in seconds and we’ll send you the details and a reminder on WhatsApp."
        image="/images/celebration-dance.jpg"
      />
      <section className="container-page py-24">
        {site.events.length ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {site.events.map((e) => (
              <EventCard key={e.id} event={e} />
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
      <CtaBand whatsappNumber={site.settings.whatsappNumber} />
    </>
  );
}
