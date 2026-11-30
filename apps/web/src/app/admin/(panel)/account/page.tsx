"use client";

import * as React from "react";
import { KeyRound, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/form-controls";
import { adminApi, ApiError } from "@/lib/admin-api";

type U = { id: string; name: string; email: string; createdAt: string };

function errText(e: unknown) {
  if (e instanceof ApiError && e.issues) return Object.values(e.issues).flat()[0] ?? e.message;
  return (e as Error).message;
}

export default function AccountPage() {
  const [users, setUsers] = React.useState<U[] | null>(null);
  const [me, setMe] = React.useState<{ sub: string; email: string } | null>(null);
  const load = React.useCallback(() => adminApi<U[]>("/users").then(setUsers).catch((e) => toast.error(e.message)), []);
  React.useEffect(() => {
    load();
    adminApi<{ sub: string; email: string }>("/me").then(setMe).catch(() => undefined);
  }, [load]);

  async function changePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    if (fd.get("next") !== fd.get("confirm")) return toast.error("The new passwords don’t match");
    try {
      await adminApi("/password", { method: "POST", json: { current: fd.get("current"), next: fd.get("next") } });
      toast.success("Password changed");
      form.reset();
    } catch (err) {
      toast.error(errText(err));
    }
  }

  async function addAdmin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    try {
      await adminApi("/users", { method: "POST", json: { name: fd.get("name"), email: fd.get("email"), password: fd.get("password") } });
      toast.success("Admin added — share the email and password with them privately");
      form.reset();
      load();
    } catch (err) {
      toast.error(errText(err));
    }
  }

  async function remove(u: U) {
    if (!window.confirm(`Remove admin access for ${u.name} (${u.email})?`)) return;
    try {
      await adminApi(`/users/${u.id}`, { method: "DELETE" });
      load();
    } catch (err) {
      toast.error(errText(err));
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold text-primary">Account & admins</h1>
        <p className="text-muted-foreground">Change your password and decide who can manage the website.</p>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Card>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="size-5" /> Change my password
          </CardTitle>
          <form onSubmit={changePassword} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="current">Current password</Label>
              <Input id="current" name="current" type="password" autoComplete="current-password" required />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="next">New password (at least 8 characters)</Label>
              <Input id="next" name="next" type="password" autoComplete="new-password" minLength={8} required />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="confirm">Type the new password again</Label>
              <Input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
            </div>
            <div>
              <Button type="submit">Change password</Button>
            </div>
          </form>
        </Card>

        <Card>
          <CardTitle>Admins</CardTitle>
          <CardDescription>Everyone here can edit the whole website and see enquiries.</CardDescription>
          <ul className="flex flex-col divide-y">
            {users?.map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-bold">
                    {u.name} {me?.sub === u.id && <span className="text-sm font-semibold text-forest-800">(you)</span>}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">{u.email}</p>
                </div>
                {me?.sub !== u.id && (
                  <Button size="sm" variant="ghost" onClick={() => remove(u)} aria-label={`Remove ${u.name}`}>
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
          <form onSubmit={addAdmin} className="flex flex-col gap-3 rounded-2xl border border-dashed p-4">
            <p className="flex items-center gap-2 font-bold">
              <UserPlus className="size-5" /> Add an admin
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="a-name">Name</Label>
                <Input id="a-name" name="name" required />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="a-email">Email</Label>
                <Input id="a-email" name="email" type="email" required />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="a-pass">Password (at least 8 characters)</Label>
              <Input id="a-pass" name="password" type="text" minLength={8} required autoComplete="off" />
            </div>
            <div>
              <Button type="submit" variant="secondary">
                Add admin
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
