"use client";

import * as React from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label, Textarea } from "@/components/ui/form-controls";
import { submitWithWhatsAppFallback } from "@/lib/submit";
import { waMessage } from "@/lib/wa-messages";
import { WaIcon } from "@/components/site/brand-icons";

export function ContactForm({ whatsappNumber }: { whatsappNumber: string }) {
  const [state, setState] = React.useState<"idle" | "sending" | "done">("idle");
  const [errors, setErrors] = React.useState<Record<string, string[] | undefined>>({});
  const [formError, setFormError] = React.useState("");
  const [result, setResult] = React.useState<{ refCode: string; whatsappUrl: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState("sending");
    setErrors({});
    setFormError("");
    const body = {
      type: "CONTACT",
      name: String(fd.get("name") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      email: String(fd.get("email") ?? ""),
      message: String(fd.get("message") ?? ""),
      website: fd.get("website"),
    };
    const r = await submitWithWhatsAppFallback("/api/enquiries", body, {
      number: whatsappNumber,
      text: waMessage("💬 New enquiry", [
        ["Name", body.name],
        ["Mobile", body.phone],
        ["Email", body.email],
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
      <div className="flex flex-col items-start gap-4 rounded-3xl bg-white p-8 text-foreground">
        <CheckCircle2 className="size-12 text-forest-800" aria-hidden />
        <h3 className="text-3xl font-semibold text-primary">Thank you! We’ll be in touch.</h3>
        <p className="text-muted-foreground">
          {result.refCode ? (
            <>
              Reference: <b className="text-primary">{result.refCode}</b>. For a quicker reply, send us a WhatsApp too.
            </>
          ) : (
            <>Tap below to send your message to Vidhi ji on WhatsApp.</>
          )}
        </p>
        <Button asChild variant="whatsapp">
          <a href={result.whatsappUrl} target="_blank" rel="noopener">
            <WaIcon className="ring-2 ring-white/90" /> Continue on WhatsApp
          </a>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5 rounded-3xl bg-white p-6 text-foreground sm:p-8">
      <h3 className="text-3xl font-semibold text-primary">Send us a message</h3>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="c-name">Your name</Label>
          <Input id="c-name" name="name" autoComplete="name" aria-invalid={!!errors.name} />
          <FieldError>{errors.name?.[0]}</FieldError>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="c-phone">Mobile number</Label>
          <Input id="c-phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel" aria-invalid={!!errors.phone} />
          <FieldError>{errors.phone?.[0]}</FieldError>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="c-email">Email (optional)</Label>
        <Input id="c-email" name="email" type="email" autoComplete="email" aria-invalid={!!errors.email} />
        <FieldError>{errors.email?.[0]}</FieldError>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="c-message">Message</Label>
        <Textarea id="c-message" name="message" />
      </div>
      <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      <FieldError>{formError}</FieldError>
      <Button type="submit" size="lg" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
