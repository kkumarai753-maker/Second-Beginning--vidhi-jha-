"use client";

import * as React from "react";
import { Briefcase, CalendarClock, CheckCircle2, ChevronDown, MapPin, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { FieldError, Input, Label, Textarea } from "@/components/ui/form-controls";
import { submitWithWhatsAppFallback } from "@/lib/submit";
import { waMessage } from "@/lib/wa-messages";
import { cn } from "@/lib/utils";
import type { Job } from "@/lib/api";
import { WaIcon } from "@/components/site/brand-icons";

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const lines = (t: string) => t.split(/\r?\n/).map((l) => l.replace(/^[-•*▪️\s]+/, "").trim()).filter(Boolean);

export function JobList({ jobs, whatsappNumber }: { jobs: Job[]; whatsappNumber: string }) {
  const [applying, setApplying] = React.useState<Job | null>(null);
  return (
    <>
      <div className="grid gap-6 lg:grid-cols-2">
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} onApply={() => setApplying(job)} />
        ))}
      </div>
      <Dialog open={!!applying} onOpenChange={(o) => !o && setApplying(null)}>
        <DialogContent className="max-w-xl">
          {applying && <ApplyForm key={applying.id} job={applying} whatsappNumber={whatsappNumber} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

function JobCard({ job, onApply }: { job: Job; onApply: () => void }) {
  const [open, setOpen] = React.useState(false);
  const reqs = lines(job.requirements);
  return (
    <article className="flex flex-col gap-4 rounded-3xl border bg-white p-6 shadow-[0_10px_40px_-24px_rgba(12,28,56,0.35)] sm:p-8">
      <div className="flex flex-wrap items-center gap-2">
        <Badge>{job.type}</Badge>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
          <MapPin className="size-4" aria-hidden /> {job.location}
        </span>
      </div>
      <h2 className="text-3xl leading-tight font-semibold text-primary">{job.title}</h2>
      <p className={cn("whitespace-pre-line text-lg text-foreground/85", !open && "line-clamp-4")}>{job.description}</p>
      {open && reqs.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="font-bold text-forest-800">What we’re looking for</p>
          <ul className="flex flex-col gap-1.5">
            {reqs.map((r) => (
              <li key={r} className="flex gap-2">
                <CheckCircle2 className="mt-1 size-4 shrink-0 text-forest-800" aria-hidden /> {r}
              </li>
            ))}
          </ul>
        </div>
      )}
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="inline-flex w-fit items-center gap-1 font-bold text-plum-700 hover:underline cursor-pointer">
        {open ? "Show less" : "Read full details"} <ChevronDown className={cn("size-4 transition", open && "rotate-180")} aria-hidden />
      </button>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <CalendarClock className="size-4" aria-hidden />
          {job.lastDate ? `Apply by ${fmtDate(job.lastDate)}` : "Open until filled"}
        </p>
        <Button onClick={onApply}>
          <Send /> Apply now
        </Button>
      </div>
    </article>
  );
}

function ApplyForm({ job, whatsappNumber }: { job: Job; whatsappNumber: string }) {
  const [state, setState] = React.useState<"idle" | "sending" | "done">("idle");
  const [errors, setErrors] = React.useState<Record<string, string[] | undefined>>({});
  const [formError, setFormError] = React.useState("");
  const [result, setResult] = React.useState<{ refCode: string; whatsappUrl: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      name: String(fd.get("name") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      email: String(fd.get("email") ?? ""),
      experience: String(fd.get("experience") ?? ""),
      message: String(fd.get("message") ?? ""),
      resumeUrl: String(fd.get("resumeUrl") ?? ""),
      website: String(fd.get("website") ?? ""),
    };
    setState("sending");
    setErrors({});
    setFormError("");
    const r = await submitWithWhatsAppFallback(`/api/careers/${job.id}/apply`, body, {
      number: whatsappNumber,
      text: waMessage("💼 Job application", [
        ["Position", job.title],
        ["Name", body.name],
        ["Mobile", body.phone],
        ["Email", body.email],
        ["Experience", body.experience],
        ["Resume / profile", body.resumeUrl],
        ["Message", body.message],
      ]),
    });
    if (r.kind === "invalid") {
      setErrors(r.issues ?? {});
      if (!r.issues) setFormError(r.error ?? "Please try again.");
      setState("idle");
      return;
    }
    setResult(r.kind === "saved" ? (r.data as { refCode: string; whatsappUrl: string }) : { refCode: "", whatsappUrl: r.url });
    setState("done");
  }

  if (state === "done" && result) {
    return (
      <div className="flex flex-col items-start gap-4">
        <CheckCircle2 className="size-12 text-forest-800" aria-hidden />
        <DialogTitle>Application received!</DialogTitle>
        <DialogDescription className="text-base">
          {result.refCode ? (
            <>
              Thank you for applying for <b>{job.title}</b>. Your reference is <b className="text-primary">{result.refCode}</b>. Our team will call you soon.
            </>
          ) : (
            <>Tap below to send your application to our team on WhatsApp.</>
          )}
        </DialogDescription>
        <Button asChild variant="whatsapp">
          <a href={result.whatsappUrl} target="_blank" rel="noopener">
            <WaIcon className="ring-2 ring-white/90" /> {result.refCode ? "Also send on WhatsApp" : "Send on WhatsApp"}
          </a>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <DialogTitle>Apply — {job.title}</DialogTitle>
        <DialogDescription>
          <Briefcase className="inline size-4 align-[-2px]" aria-hidden /> {job.type} · {job.location}
        </DialogDescription>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="a-name">Full name</Label>
          <Input id="a-name" name="name" autoComplete="name" required aria-invalid={!!errors.name} />
          <FieldError>{errors.name?.[0]}</FieldError>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="a-phone">Mobile / WhatsApp</Label>
          <Input id="a-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required aria-invalid={!!errors.phone} />
          <FieldError>{errors.phone?.[0]}</FieldError>
        </div>
        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label htmlFor="a-email">Email (optional)</Label>
          <Input id="a-email" name="email" type="email" autoComplete="email" aria-invalid={!!errors.email} />
          <FieldError>{errors.email?.[0]}</FieldError>
        </div>
        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label htmlFor="a-exp">Experience (optional)</Label>
          <Input id="a-exp" name="experience" placeholder="e.g. 3 years in event coordination" />
        </div>
        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label htmlFor="a-cv">Resume / LinkedIn / Google Drive link (optional)</Label>
          <Input id="a-cv" name="resumeUrl" type="url" inputMode="url" placeholder="https://…" aria-invalid={!!errors.resumeUrl} />
          <FieldError>{errors.resumeUrl?.[0]}</FieldError>
        </div>
        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label htmlFor="a-msg">Why would you like to join? (optional)</Label>
          <Textarea id="a-msg" name="message" rows={3} />
        </div>
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {formError && <p className="font-semibold text-destructive">{formError}</p>}
      <Button type="submit" size="lg" disabled={state === "sending"}>
        <Send /> {state === "sending" ? "Sending…" : "Submit application"}
      </Button>
    </form>
  );
}
