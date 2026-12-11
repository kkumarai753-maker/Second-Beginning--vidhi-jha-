"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/form-controls";
import { AuthHeader, AuthShell, authCardClass } from "@/components/admin/auth-card";
import { adminApi, ApiError } from "@/lib/admin-api";

function ResetForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const [check, setCheck] = React.useState<{ valid: boolean; email?: string } | null>(null);
  const [show, setShow] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (!token) return setCheck({ valid: false });
    adminApi<{ valid: boolean; email?: string }>(`/reset-password?token=${encodeURIComponent(token)}`)
      .then(setCheck)
      .catch(() => setCheck({ valid: false }));
  }, [token]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const password = String(fd.get("password") ?? "");
    if (password !== String(fd.get("confirm") ?? "")) return setError("The two passwords don’t match.");
    setBusy(true);
    setError("");
    try {
      await adminApi("/reset-password", { method: "POST", json: { token, password } });
      router.replace("/admin/login?reset=1");
    } catch (err) {
      setError(err instanceof ApiError ? (err.issues?.password?.[0] ?? err.message) : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  if (!check) return <p className="text-center text-muted-foreground">Checking your link…</p>;

  if (!check.valid)
    return (
      <>
        <AuthHeader title="Link expired" text="This reset link is invalid, already used or older than 30 minutes." />
        <Button asChild size="lg">
          <Link href="/admin/forgot-password">Send a new link</Link>
        </Button>
      </>
    );

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <AuthHeader title="Choose a new password" text={`For ${check.email}. Use at least 8 characters — a short sentence is easy to remember.`} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">New password</Label>
        <div className="relative">
          <Input id="password" name="password" type={show ? "text" : "password"} autoComplete="new-password" minLength={8} required autoFocus className="pr-12" />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center text-muted-foreground hover:text-foreground cursor-pointer"
          >
            {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="confirm">Type it again</Label>
        <Input id="confirm" name="confirm" type={show ? "text" : "password"} autoComplete="new-password" minLength={8} required />
      </div>
      <FieldError>{error}</FieldError>
      <Button type="submit" size="lg" disabled={busy}>
        <KeyRound /> {busy ? "Saving…" : "Save new password"}
      </Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell>
      <div className={authCardClass}>
        <React.Suspense>
          <ResetForm />
        </React.Suspense>
        <Link href="/admin/login" className="inline-flex items-center justify-center gap-1.5 text-sm font-bold text-forest-800 hover:underline">
          <ArrowLeft className="size-4" aria-hidden /> Back to sign in
        </Link>
      </div>
    </AuthShell>
  );
}
