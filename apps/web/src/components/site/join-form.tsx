"use client";

import * as React from "react";
import Image from "@/components/site/smart-image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label, Textarea } from "@/components/ui/form-controls";
import { cn } from "@/lib/utils";
import { iconFor, type IconItem } from "@/lib/content";
import { submitWithWhatsAppFallback } from "@/lib/submit";
import { waMessage } from "@/lib/wa-messages";
import { WaIcon } from "@/components/site/brand-icons";

type Form = {
  name: string;
  phone: string;
  email: string;
  area: string;
  ageGroup: string;
  interests: string[];
  message: string;
  whatsappOptIn: boolean;
  website: string;
};

const STEPS = ["About you", "Your interests", "Confirm"];

export function JoinForm({ fee, interests, ageGroups, whatsappNumber }: { fee: string; interests: IconItem[]; ageGroups: string[]; whatsappNumber: string }) {
  const [step, setStep] = React.useState(0);
  const [dir, setDir] = React.useState(1);
  const [form, setForm] = React.useState<Form>({
    name: "",
    phone: "",
    email: "",
    area: "",
    ageGroup: "",
    interests: [],
    message: "",
    whatsappOptIn: true,
    website: "",
  });
  const [errors, setErrors] = React.useState<Record<string, string | undefined>>({});
  const [sending, setSending] = React.useState(false);
  const [done, setDone] = React.useState<{ refCode: string; whatsappUrl: string; viaWhatsApp?: boolean } | null>(null);
  const headingRef = React.useRef<HTMLHeadingElement>(null);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  function validateStep(s: number) {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (form.name.trim().length < 2) e.name = "Please enter your full name";
      if (!/^(\+?91)?[6-9]\d{9}$/.test(form.phone.replace(/[\s-]/g, ""))) e.phone = "Please enter a valid 10-digit mobile number";
      if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Please check your email address";
      if (!form.ageGroup) e.ageGroup = "Please choose your age group";
    }
    if (s === 1 && form.interests.length === 0) e.interests = "Pick at least one thing you’d enjoy";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function go(to: number) {
    if (to > step && !validateStep(step)) return;
    setDir(to > step ? 1 : -1);
    setStep(to);
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  async function submit() {
    setSending(true);
    setErrors({});
    const r = await submitWithWhatsAppFallback(
      "/api/enquiries",
      { ...form, type: "MEMBERSHIP" },
      {
        number: whatsappNumber,
        text: waMessage("🌸 New membership request", [
          ["Name", form.name],
          ["Mobile", form.phone],
          ["Email", form.email],
          ["Area", form.area],
          ["Age group", form.ageGroup],
          ["Interests", form.interests.join(", ")],
          ["Message", form.message],
        ]),
      },
    );
    try {
      if (r.kind === "saved") setDone(r.data as { refCode: string; whatsappUrl: string });
      else if (r.kind === "whatsapp") setDone({ refCode: "", whatsappUrl: r.url, viaWhatsApp: true });
      else {
        const issues = r.issues ?? {};
        setErrors({ form: r.error, ...Object.fromEntries(Object.entries(issues).map(([k, v]) => [k, v[0]])) });
        if (issues.name || issues.phone || issues.email) go(0);
      }
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-5 rounded-3xl bg-white p-8 text-center shadow-[0_30px_60px_-30px_rgba(12,28,56,0.45)] sm:p-12"
      >
        <motion.div initial={{ y: 20, rotate: -8, opacity: 0 }} animate={{ y: [20, -8, 0], rotate: [-8, 6, 0], opacity: 1 }} transition={{ duration: 1.2 }}>
          <Image src="/brand/sb-mark.svg" alt="" width={130} height={101} unoptimized />
        </motion.div>
        <h2 className="text-4xl font-semibold text-primary">Welcome to your second beginning, {form.name.split(" ")[0]}!</h2>
        <p className="max-w-md text-lg text-muted-foreground">
          {done.viaWhatsApp ? (
            <>One last tap: send your details to Vidhi ji on WhatsApp and our team will call you soon.</>
          ) : (
            <>
              We’ve received your request. Our team will call you soon. Your reference number is{" "}
              <span className="rounded-lg bg-secondary px-2 py-0.5 font-extrabold text-primary">{done.refCode}</span>
            </>
          )}
        </p>
        <Button asChild variant="whatsapp" size="lg">
          <a href={done.whatsappUrl} target="_blank" rel="noopener">
            <WaIcon className="ring-2 ring-white/90" /> {done.viaWhatsApp ? "Send on WhatsApp" : "Say hello on WhatsApp"}
          </a>
        </Button>
        <p className="text-sm text-muted-foreground">Sending this message helps us reach you faster.</p>
      </motion.div>
    );
  }

  return (
    <div className="rounded-3xl bg-white p-6 shadow-[0_30px_60px_-30px_rgba(12,28,56,0.45)] sm:p-10">
      {/* progress */}
      <ol className="mb-8 grid grid-cols-3 gap-3" aria-label="Form progress">
        {STEPS.map((s, i) => (
          <li key={s} className="flex flex-col gap-2">
            <span className={cn("h-1.5 rounded-full transition-colors duration-500", i <= step ? "bg-primary" : "bg-lavender-200")} />
            <span className={cn("flex items-center gap-1.5 text-sm font-bold", i <= step ? "text-primary" : "text-muted-foreground")} aria-current={i === step ? "step" : undefined}>
              {i < step && <Check className="size-4" aria-hidden />}
              {i + 1}. {s}
            </span>
          </li>
        ))}
      </ol>

      <AnimatePresence mode="wait" custom={dir}>
        <motion.div
          key={step}
          custom={dir}
          initial={{ opacity: 0, x: dir * 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: dir * -40 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="flex flex-col gap-6"
        >
          <h2 ref={headingRef} tabIndex={-1} className="text-3xl font-semibold text-primary outline-none">
            {step === 0 && "Tell us a little about you"}
            {step === 1 && "What would you love to do?"}
            {step === 2 && "Almost done — please check"}
          </h2>

          {step === 0 && (
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label htmlFor="name">Full name *</Label>
                <Input id="name" value={form.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" aria-invalid={!!errors.name} />
                <FieldError>{errors.name}</FieldError>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="phone">Mobile / WhatsApp number *</Label>
                <Input id="phone" type="tel" inputMode="numeric" value={form.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" placeholder="10-digit mobile" aria-invalid={!!errors.phone} />
                <FieldError>{errors.phone}</FieldError>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="email">Email (optional)</Label>
                <Input id="email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" aria-invalid={!!errors.email} />
                <FieldError>{errors.email}</FieldError>
              </div>
              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label htmlFor="area">Area in Nagpur</Label>
                <Input id="area" value={form.area} onChange={(e) => set("area", e.target.value)} placeholder="e.g. Jaitala, Dharampeth, Manish Nagar" />
              </div>
              <fieldset className="flex flex-col gap-3 sm:col-span-2">
                <legend className="mb-3 font-bold">Age group *</legend>
                <div className="flex flex-wrap gap-2">
                  {ageGroups.map((a) => (
                    <button
                      key={a}
                      type="button"
                      aria-pressed={form.ageGroup === a}
                      onClick={() => set("ageGroup", a)}
                      className={cn(
                        "h-12 min-w-20 rounded-full border-2 px-5 font-bold transition cursor-pointer",
                        form.ageGroup === a ? "border-primary bg-primary text-white" : "border-input bg-white hover:border-plum-500",
                      )}
                    >
                      {a}
                    </button>
                  ))}
                </div>
                <FieldError>{errors.ageGroup}</FieldError>
              </fieldset>
              <input type="text" name="website" value={form.website} onChange={(e) => set("website", e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
            </div>
          )}

          {step === 1 && (
            <div className="flex flex-col gap-5">
              <p className="text-muted-foreground">Choose as many as you like.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {interests.map(({ title, icon }) => {
                  const Icon = iconFor(icon);
                  const on = form.interests.includes(title);
                  return (
                    <button
                      key={title}
                      type="button"
                      aria-pressed={on}
                      onClick={() => set("interests", on ? form.interests.filter((x) => x !== title) : [...form.interests, title])}
                      className={cn(
                        "flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-bold transition cursor-pointer",
                        on ? "border-primary bg-lavender-50 text-primary" : "border-border bg-white hover:border-lavender-300",
                      )}
                    >
                      <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", on ? "bg-primary text-white" : "bg-secondary text-primary")}>
                        {on ? <Check className="size-5" /> : <Icon className="size-5" />}
                      </span>
                      {title}
                    </button>
                  );
                })}
              </div>
              <FieldError>{errors.interests}</FieldError>
              <div className="flex flex-col gap-2">
                <Label htmlFor="message">Anything you’d like to tell us? (optional)</Label>
                <Textarea id="message" value={form.message} onChange={(e) => set("message", e.target.value)} placeholder="Your hobbies, a skill you can share, or a question…" />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-5">
              <dl className="grid gap-x-6 gap-y-3 rounded-2xl bg-lavender-50 p-6 sm:grid-cols-[auto_1fr]">
                <dt className="font-bold text-muted-foreground">Name</dt>
                <dd>{form.name}</dd>
                <dt className="font-bold text-muted-foreground">Mobile</dt>
                <dd>{form.phone}</dd>
                {form.email && (
                  <>
                    <dt className="font-bold text-muted-foreground">Email</dt>
                    <dd className="break-all">{form.email}</dd>
                  </>
                )}
                {form.area && (
                  <>
                    <dt className="font-bold text-muted-foreground">Area</dt>
                    <dd>{form.area}</dd>
                  </>
                )}
                <dt className="font-bold text-muted-foreground">Age group</dt>
                <dd>{form.ageGroup}</dd>
                <dt className="font-bold text-muted-foreground">Interests</dt>
                <dd>{form.interests.join(", ")}</dd>
              </dl>
              {fee && (
                <p className="rounded-2xl border border-forest-800/20 bg-forest-100 p-4 font-semibold text-forest-900">Membership fee: {fee}</p>
              )}
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border p-4">
                <input type="checkbox" checked={form.whatsappOptIn} onChange={(e) => set("whatsappOptIn", e.target.checked)} className="mt-1 size-5 accent-primary" />
                <span>
                  <span className="font-bold">Send me updates on WhatsApp</span>
                  <span className="block text-sm text-muted-foreground">Event invitations and reminders. You can stop anytime.</span>
                </span>
              </label>
              <FieldError>{errors.form}</FieldError>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        {step > 0 ? (
          <Button variant="ghost" onClick={() => go(step - 1)}>
            <ArrowLeft /> Back
          </Button>
        ) : (
          <span />
        )}
        {step < 2 ? (
          <Button size="lg" onClick={() => go(step + 1)}>
            Continue <ArrowRight />
          </Button>
        ) : (
          <Button size="lg" onClick={submit} disabled={sending}>
            {sending ? "Sending…" : "Send my request"} {!sending && <Check />}
          </Button>
        )}
      </div>
    </div>
  );
}
