import type { Metadata } from "next";
import Image from "@/components/site/smart-image";
import { Check } from "lucide-react";
import { JoinForm } from "@/components/site/join-form";
import { Button } from "@/components/ui/button";
import { getSite } from "@/lib/api";
import { waUrl } from "@/lib/utils";
import { QUICK_MESSAGES } from "@/lib/wa-messages";
import { WaIcon } from "@/components/site/brand-icons";

export const metadata: Metadata = { title: "Become a Member" };
export const dynamic = "force-dynamic";

export default async function JoinPage() {
  const { settings, content } = await getSite();
  const { join, membership } = content;
  return (
    <section className="relative overflow-hidden bg-lavender-50">
      <div aria-hidden className="pointer-events-none absolute -top-40 -left-40 size-[34rem] rounded-full bg-lavender-200/70 blur-3xl" />
      <div className="container-page relative grid gap-12 pt-32 pb-16 lg:grid-cols-[0.9fr_1.1fr] lg:pt-36 lg:pb-24">
        <div className="flex flex-col gap-6">
          <p className="eyebrow text-forest-800">Become a member</p>
          <h1 className="text-5xl leading-[1.06] font-semibold text-primary sm:text-6xl">{join.title}</h1>
          <p className="text-xl text-muted-foreground">{join.text}</p>
          <ul className="flex flex-col gap-3">
            {membership.benefits.map((b, i) => (
              <li key={`${b}-${i}`} className="flex items-center gap-3 text-lg font-semibold">
                <span className="grid size-8 place-items-center rounded-full bg-forest-800 text-white">
                  <Check className="size-4" aria-hidden />
                </span>
                {b}
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-col gap-3 rounded-3xl bg-white p-6">
            <p className="font-bold">Prefer to talk first?</p>
            <Button asChild variant="whatsapp" className="w-fit">
              <a href={waUrl(settings.whatsappNumber, QUICK_MESSAGES.join)} target="_blank" rel="noopener">
                <WaIcon className="ring-2 ring-white/90" /> Join via WhatsApp
              </a>
            </Button>
          </div>
          <div className="relative mt-2 hidden aspect-[16/10] overflow-hidden rounded-3xl lg:block">
            {join.image && <Image src={join.image} alt="" fill sizes="480px" className="object-cover" />}
          </div>
        </div>
        <JoinForm fee={settings.membershipFee} interests={content.activities.items} ageGroups={membership.ageGroups} whatsappNumber={settings.whatsappNumber} />
      </div>
    </section>
  );
}
