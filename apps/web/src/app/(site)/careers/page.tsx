import type { Metadata } from "next";
import { BriefcaseBusiness } from "lucide-react";
import { PageHero, CtaBand } from "@/components/site/blocks";
import { JobList } from "@/components/site/careers";
import { Button } from "@/components/ui/button";
import { getCareers, getSite } from "@/lib/api";
import { waUrl } from "@/lib/utils";
import { QUICK_MESSAGES } from "@/lib/wa-messages";
import { WaIcon } from "@/components/site/brand-icons";

export const metadata: Metadata = { title: "Careers", description: "Jobs, internships and volunteering at Second Beginning Welfare Foundation, Nagpur." };
export const dynamic = "force-dynamic";

export default async function CareersPage() {
  const [site, jobs] = await Promise.all([getSite(), getCareers()]);
  const c = site.content.careers;
  return (
    <>
      <PageHero eyebrow="Careers" title={c.title} text={c.text} image={c.image} />
      <section className="container-page py-20 sm:py-24">
        {jobs.length ? (
          <div className="flex flex-col gap-8">
            <p className="text-lg text-muted-foreground">
              {jobs.length} open {jobs.length === 1 ? "position" : "positions"} — tap <b>Apply now</b> and our team will get back to you.
            </p>
            <JobList jobs={jobs} whatsappNumber={site.settings.whatsappNumber} />
          </div>
        ) : (
          <div className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-3xl border bg-white p-10 text-center">
            <BriefcaseBusiness className="size-12 text-plum-700" aria-hidden />
            <h2 className="text-3xl font-semibold text-primary">{c.emptyTitle}</h2>
            <p className="text-muted-foreground">{c.emptyText}</p>
            <Button asChild variant="whatsapp">
              <a href={waUrl(site.settings.whatsappNumber, QUICK_MESSAGES.careers)} target="_blank" rel="noopener">
                <WaIcon className="ring-2 ring-white/90" /> Ask about opportunities
              </a>
            </Button>
          </div>
        )}
      </section>
      <CtaBand whatsappNumber={site.settings.whatsappNumber} cta={site.content.cta} />
    </>
  );
}
