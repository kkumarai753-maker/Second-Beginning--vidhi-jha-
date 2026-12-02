"use client";

import * as React from "react";
import Image from "@/components/site/smart-image";
import { CalendarDays, CheckCircle2, MapPin, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FieldError, Input, Label, NativeSelect } from "@/components/ui/form-controls";
import { formatEventDate } from "@/lib/utils";
import { submitWithWhatsAppFallback } from "@/lib/submit";
import { waMessage } from "@/lib/wa-messages";
import type { EventItem } from "@/lib/api";
import { WaIcon } from "@/components/site/brand-icons";

function RsvpDialog({ event, whatsappNumber }: { event: EventItem; whatsappNumber: string }) {
  const [state, setState] = React.useState<"idle" | "sending" | "done">("idle");
  const [errors, setErrors] = React.useState<Record<string, string[] | undefined>>({});
  const [formError, setFormError] = React.useState("");
  const [waLink, setWaLink] = React.useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState("sending");
    setErrors({});
    setFormError("");
    const body = { name: String(fd.get("name") ?? ""), phone: String(fd.get("phone") ?? ""), guests: Number(fd.get("guests") ?? 0) };
    const r = await submitWithWhatsAppFallback(`/api/events/${event.id}/rsvp`, body, {
      number: whatsappNumber,
      text: waMessage("📅 Event registration", [
        ["Event", event.title],
        ["Date", formatEventDate(event.startsAt)?.full],
        ["Name", body.name],
        ["Mobile", body.phone],
        ["Coming with", body.guests ? `${body.guests} friend(s)` : "Just me"],
      ]),
    });
    if (r.kind === "invalid") {
      setErrors(r.issues ?? {});
      setFormError(r.issues ? "" : r.error ?? "Could not register. Please try again.");
      setState("idle");
      return;
    }
    setWaLink(r.kind === "saved" ? String(r.data.whatsappUrl) : r.url);
    setState("done");
  }

  return (
    <Dialog onOpenChange={(o) => !o && setTimeout(() => setState("idle"), 300)}>
      <DialogTrigger asChild>
        <Button className="w-full sm:w-auto">I’ll be there</Button>
      </DialogTrigger>
      <DialogContent>
        {state === "done" ? (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <CheckCircle2 className="size-14 text-forest-800" aria-hidden />
            <DialogTitle className="pr-0">You’re registered!</DialogTitle>
            <DialogDescription>
              We’ve saved your place for <b>{event.title}</b>. Send us a quick WhatsApp so we can share details and reminders.
            </DialogDescription>
            <Button asChild variant="whatsapp" size="lg">
              <a href={waLink} target="_blank" rel="noopener">
                <WaIcon className="ring-2 ring-white/90" /> Confirm on WhatsApp
              </a>
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
            <div className="flex flex-col gap-1">
              <DialogTitle>Register for {event.title}</DialogTitle>
              <DialogDescription>Guests and first-timers are always welcome.</DialogDescription>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor={`n-${event.id}`}>Your name</Label>
              <Input id={`n-${event.id}`} name="name" autoComplete="name" required aria-invalid={!!errors.name} />
              <FieldError>{errors.name?.[0]}</FieldError>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor={`p-${event.id}`}>Mobile / WhatsApp number</Label>
              <Input id={`p-${event.id}`} name="phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="10-digit mobile" required aria-invalid={!!errors.phone} />
              <FieldError>{errors.phone?.[0]}</FieldError>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor={`g-${event.id}`}>Bringing a friend?</Label>
              <NativeSelect id={`g-${event.id}`} name="guests" defaultValue="0">
                <option value="0">Just me</option>
                <option value="1">Me + 1 friend</option>
                <option value="2">Me + 2 friends</option>
                <option value="3">Me + 3 friends</option>
              </NativeSelect>
            </div>
            <FieldError>{formError}</FieldError>
            <Button type="submit" size="lg" disabled={state === "sending"}>
              {state === "sending" ? "Saving…" : "Confirm my place"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function EventCard({ event, whatsappNumber }: { event: EventItem; whatsappNumber: string }) {
  const date = formatEventDate(event.startsAt);
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border bg-white transition hover:-translate-y-1 hover:shadow-[0_24px_40px_-24px_rgba(12,28,56,0.45)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-lavender-100">
        {event.imageUrl && (
          <Image src={event.imageUrl} alt="" fill sizes="(min-width: 1024px) 380px, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
        )}
        <div className="absolute top-4 left-4 flex flex-col items-center rounded-2xl bg-white px-3 py-2 leading-none shadow">
          {date ? (
            <>
              <span className="font-serif text-2xl font-semibold text-primary">{date.day}</span>
              <span className="text-xs font-extrabold tracking-wider text-forest-800 uppercase">{date.month}</span>
            </>
          ) : (
            <span className="px-1 py-1 text-xs font-extrabold tracking-wider text-forest-800 uppercase">Date soon</span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <Badge className="w-fit">{event.category}</Badge>
        <h3 className="text-2xl font-semibold text-foreground">{event.title}</h3>
        <p className="text-muted-foreground">{event.description}</p>
        <div className="mt-auto flex flex-col gap-2 pt-2 text-[0.95rem] text-foreground/80">
          <p className="flex items-center gap-2">
            <CalendarDays className="size-4 text-plum-700" aria-hidden />
            {date ? date.full : "Date to be announced — register to be informed first"}
          </p>
          {event.venue && (
            <p className="flex items-center gap-2">
              <MapPin className="size-4 text-plum-700" aria-hidden />
              {event.venue}
            </p>
          )}
          {event.rsvpCount > 0 && (
            <p className="flex items-center gap-2">
              <Users className="size-4 text-plum-700" aria-hidden />
              {event.rsvpCount} {event.rsvpCount === 1 ? "person" : "people"} registered
            </p>
          )}
        </div>
        <div className="pt-3">
          <RsvpDialog event={event} whatsappNumber={whatsappNumber} />
        </div>
      </div>
    </article>
  );
}
