"use client";

import * as React from "react";
import { CheckCircle2, ExternalLink, Mail, Send, Unplug } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input, Label, PasswordInput } from "@/components/ui/form-controls";
import { adminApi, ApiError } from "@/lib/admin-api";

type MailInfo = { configured: boolean; source: "env" | "admin" | null; host: string; port: number; user: string; fromName: string };

const errText = (e: unknown) => (e instanceof ApiError && e.issues ? (Object.values(e.issues).flat()[0] ?? e.message) : (e as Error).message);

/** Connects a Gmail (or other) account so the website can email password-reset links. */
export function MailSettingsCard({ defaultEmail }: { defaultEmail?: string }) {
  const [info, setInfo] = React.useState<MailInfo | null>(null);
  const [busy, setBusy] = React.useState<"" | "save" | "test" | "remove">("");
  const [advanced, setAdvanced] = React.useState(false);

  React.useEffect(() => {
    adminApi<MailInfo>("/mail-settings").then(setInfo).catch((e) => toast.error(e.message));
  }, []);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy("save");
    try {
      const r = await adminApi<MailInfo>("/mail-settings", {
        method: "PUT",
        json: { host: fd.get("host"), port: fd.get("port"), user: fd.get("user"), pass: fd.get("pass") || undefined, fromName: fd.get("fromName") },
      });
      setInfo(r);
      (e.target as HTMLFormElement).querySelector<HTMLInputElement>("#mail-pass")!.value = "";
      toast.success("Email connected — reset links can now be sent");
    } catch (err) {
      toast.error(errText(err));
    } finally {
      setBusy("");
    }
  }

  async function test() {
    setBusy("test");
    try {
      const r = await adminApi<{ to: string }>("/mail-settings/test", { method: "POST" });
      toast.success(`Test email sent to ${r.to}`);
    } catch (err) {
      toast.error(errText(err));
    } finally {
      setBusy("");
    }
  }

  async function disconnect() {
    if (!window.confirm("Disconnect this email? The “Forgot password?” page will stop sending links until you connect one again.")) return;
    setBusy("remove");
    try {
      setInfo(await adminApi<MailInfo>("/mail-settings", { method: "DELETE" }));
      toast.success("Email disconnected");
    } catch (err) {
      toast.error(errText(err));
    } finally {
      setBusy("");
    }
  }

  return (
    <Card className="xl:col-span-2">
      <CardTitle className="flex items-center gap-2">
        <Mail className="size-5" /> Email for password resets
      </CardTitle>
      <CardDescription>
        The “Forgot password?” link on the sign-in page emails a reset link from this account. Connect it once — a Gmail account works best.
      </CardDescription>

      {info &&
        (info.configured ? (
          <p className="flex flex-wrap items-center gap-2 rounded-xl bg-emerald-50 p-3 font-semibold text-emerald-900 ring-1 ring-emerald-200">
            <CheckCircle2 className="size-5" aria-hidden /> Connected: reset emails are sent from {info.user}
          </p>
        ) : (
          <p className="rounded-xl bg-amber-100 p-3 font-semibold text-amber-900">Not connected yet — “Forgot password?” can’t send emails.</p>
        ))}

      {info?.source === "env" ? (
        <p className="text-sm text-muted-foreground">This email is set in the server settings (Vercel). Change it there.</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <ol className="flex list-decimal flex-col gap-2 self-start rounded-2xl bg-lavender-50 p-5 pl-9 text-sm leading-relaxed">
            <li>
              Sign in to the Gmail account that should send the emails (for example <b>{defaultEmail || "your Gmail"}</b>).
            </li>
            <li>
              Make sure <b>2-Step Verification</b> is on in your Google Account → Security.
            </li>
            <li>
              Open{" "}
              <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold text-forest-800 underline">
                Google App passwords <ExternalLink className="size-3.5" aria-hidden />
              </a>
              , type the name <b>Second Beginning website</b> and click <b>Create</b>.
            </li>
            <li>Copy the 16-letter password Google shows and paste it here, then click Connect. Google shows it only once.</li>
          </ol>

          <form onSubmit={save} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="mail-user">Gmail address</Label>
              <Input id="mail-user" name="user" type="email" required defaultValue={info?.user || defaultEmail || ""} key={info?.user ?? "u"} autoComplete="off" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="mail-pass">App password {info?.configured && <span className="font-normal text-muted-foreground">(leave empty to keep the saved one)</span>}</Label>
              <PasswordInput id="mail-pass" name="pass" autoComplete="new-password" placeholder="xxxx xxxx xxxx xxxx" required={!info?.configured} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="mail-from">Sender name</Label>
              <Input id="mail-from" name="fromName" defaultValue={info?.fromName ?? "Second Beginning"} key={info?.fromName ?? "f"} />
            </div>
            <div className={advanced ? "grid gap-3 sm:grid-cols-[1fr_8rem]" : "hidden"}>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="mail-host">Mail server (SMTP)</Label>
                <Input id="mail-host" name="host" defaultValue={info?.host ?? "smtp.gmail.com"} key={info?.host ?? "h"} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="mail-port">Port</Label>
                <Input id="mail-port" name="port" type="number" defaultValue={info?.port ?? 465} key={String(info?.port ?? "p")} />
              </div>
            </div>
            {!advanced && (
              <button type="button" onClick={() => setAdvanced(true)} className="w-fit text-sm font-semibold text-muted-foreground underline cursor-pointer">
                Not using Gmail? Show server settings
              </button>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              <Button type="submit" disabled={!!busy}>
                {busy === "save" ? "Checking…" : info?.configured ? "Save changes" : "Connect email"}
              </Button>
              {info?.configured && (
                <>
                  <Button type="button" variant="secondary" onClick={test} disabled={!!busy}>
                    <Send className="size-4" /> {busy === "test" ? "Sending…" : "Send test email to me"}
                  </Button>
                  <Button type="button" variant="ghost" onClick={disconnect} disabled={!!busy}>
                    <Unplug className="size-4" /> Disconnect
                  </Button>
                </>
              )}
            </div>
          </form>
        </div>
      )}
    </Card>
  );
}
