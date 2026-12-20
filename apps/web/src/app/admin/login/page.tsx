"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label, PasswordInput } from "@/components/ui/form-controls";
import { adminApi, ApiError } from "@/lib/admin-api";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await adminApi("/login", { method: "POST", json: { email: fd.get("email"), password: fd.get("password") } });
      const next = params.get("next");
      router.replace(next && next.startsWith("/admin") ? next : "/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not sign in");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-sm flex-col gap-5 rounded-3xl bg-white p-8 shadow-xl">
      <div className="flex flex-col items-center gap-2 text-center">
        <Image src="/brand/sb-mark.svg" alt="" width={84} height={65} unoptimized />
        <h1 className="text-3xl font-semibold text-primary">Admin sign in</h1>
        <p className="text-sm text-muted-foreground">Second Beginning Welfare Foundation</p>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="username" required />
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <Label htmlFor="password">Password</Label>
          <Link href="/admin/forgot-password" className="text-sm font-bold text-forest-800 underline-offset-4 hover:underline">
            Forgot password?
          </Link>
        </div>
        <PasswordInput id="password" name="password" autoComplete="current-password" required />
      </div>
      <FieldError>{error}</FieldError>
      {params.get("reset") === "1" && !error && (
        <p className="rounded-xl bg-forest-100 p-3 text-sm font-semibold text-forest-900">Your password has been changed. Please sign in with the new password.</p>
      )}
      <Button type="submit" size="lg" disabled={busy}>
        <Lock /> {busy ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-gradient-to-br from-plum-900 to-plum-700 p-6">
      <React.Suspense>
        <LoginForm />
      </React.Suspense>
    </main>
  );
}
