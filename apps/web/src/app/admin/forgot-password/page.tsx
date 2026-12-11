"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, MailCheck, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/form-controls";
import { AuthHeader, AuthShell, authCardClass } from "@/components/admin/auth-card";
import { adminApi, ApiError } from "@/lib/admin-api";

export default function ForgotPasswordPage() {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [sent, setSent] = React.useState<{ email: string; emailEnabled: boolean } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    setBusy(true);
    setError("");
    try {
      const r = await adminApi<{ emailEnabled: boolean }>("/forgot-password", { method: "POST", json: { email } });
      setSent({ email: email.toLowerCase(), emailEnabled: r.emailEnabled });
    } catch (err) {
      setError(err instanceof ApiError ? (err.issues?.email?.[0] ?? err.message) : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <div className={authCardClass}>
        {sent ? (
          sent.emailEnabled ? (
            <>
              <div className="flex flex-col items-center gap-3 text-center">
                <span className="grid size-16 place-items-center rounded-full bg-forest-100 text-forest-800">
                  <MailCheck className="size-8" aria-hidden />
                </span>
                <h1 className="text-3xl font-semibold text-primary">Check your email</h1>
                <p className="text-pretty text-muted-foreground">
                  If <b className="text-foreground">{sent.email}</b> is an admin email, a link to reset the password is on its way. It works once and
                  expires in 30 minutes.
                </p>
                <p className="text-sm text-muted-foreground">Can’t find it? Check the Spam / Promotions folder, or try again in a minute.</p>
              </div>
              <Button variant="secondary" onClick={() => setSent(null)}>
                Send again
              </Button>
            </>
          ) : (
            <>
              <AuthHeader title="Email isn’t set up yet" text="The website can’t send reset emails until an admin connects an email account." />
              <p className="rounded-xl bg-lavender-50 p-4 text-sm text-pretty">
                Ask another admin to open <b>Account &amp; admins</b> and click <b>Set new password</b> next to your name. They can also connect the
                Gmail account under <b>Email for password resets</b> so this page works next time.
              </p>
            </>
          )
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-5">
            <AuthHeader title="Forgot password?" text="Enter your admin email and we’ll send you a link to choose a new password." />
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Admin email</Label>
              <Input id="email" name="email" type="email" autoComplete="username" required autoFocus />
            </div>
            <FieldError>{error}</FieldError>
            <Button type="submit" size="lg" disabled={busy}>
              <Send /> {busy ? "Sending…" : "Send reset link"}
            </Button>
          </form>
        )}
        <Link href="/admin/login" className="inline-flex items-center justify-center gap-1.5 text-sm font-bold text-forest-800 hover:underline">
          <ArrowLeft className="size-4" aria-hidden /> Back to sign in
        </Link>
      </div>
    </AuthShell>
  );
}
