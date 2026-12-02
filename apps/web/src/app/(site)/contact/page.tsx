import type { Metadata } from "next";
import { Mail, MapPin } from "lucide-react";
import { PageHero } from "@/components/site/blocks";
import { ContactForm } from "@/components/site/contact-form";
import { Button } from "@/components/ui/button";
import { getSite } from "@/lib/api";
import { waUrl } from "@/lib/utils";
import { QUICK_MESSAGES } from "@/lib/wa-messages";
import { CallIcon, WaIcon } from "@/components/site/brand-icons";

export const metadata: Metadata = { title: "Contact" };
export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const { settings, content } = await getSite();
  const mapSrc =
    settings.mapEmbedUrl || `https://maps.google.com/maps?q=${encodeURIComponent("Kunal Housing Society, Jaitala, Nagpur 440036")}&output=embed`;
  return (
    <>
      <PageHero eyebrow={content.contact.eyebrow} title={content.contact.pageTitle} text={content.contact.pageText} />
      <section className="container-page grid gap-10 py-24 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-5 rounded-3xl border bg-white p-7">
            <p className="flex gap-4">
              <MapPin className="mt-1 size-6 shrink-0 text-plum-700" aria-hidden />
              <span>
                <span className="block font-bold">Office address</span>
                {settings.address}
              </span>
            </p>
            <a href={`mailto:${settings.email}`} className="flex gap-4 hover:text-primary">
              <Mail className="mt-1 size-6 shrink-0 text-plum-700" aria-hidden />
              <span>
                <span className="block font-bold">Email</span>
                <span className="break-all">{settings.email}</span>
              </span>
            </a>
            {settings.phone && (
              <a href={`tel:${settings.phone}`} className="flex gap-4 hover:text-primary">
                <CallIcon className="mt-0.5 size-7" />
                <span>
                  <span className="block font-bold">Phone</span>
                  {settings.phone}
                </span>
              </a>
            )}
            <Button asChild variant="whatsapp" size="lg" className="w-fit">
              <a href={waUrl(settings.whatsappNumber, QUICK_MESSAGES.general)} target="_blank" rel="noopener">
                <WaIcon className="ring-2 ring-white/90" /> Chat on WhatsApp
              </a>
            </Button>
          </div>
          <div className="overflow-hidden rounded-3xl border bg-white">
            <iframe title="Map to Second Beginning office" src={mapSrc} className="h-80 w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </div>
        <div className="rounded-3xl bg-forest-800 p-2">
          <ContactForm whatsappNumber={settings.whatsappNumber} />
        </div>
      </section>
    </>
  );
}
