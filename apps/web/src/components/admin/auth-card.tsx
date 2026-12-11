import Image from "next/image";

/** Shared frame for the sign-in and password-recovery pages. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return <main className="grid min-h-dvh place-items-center bg-gradient-to-br from-plum-900 to-plum-700 p-6">{children}</main>;
}

export function AuthHeader({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <Image src="/brand/sb-mark.svg" alt="" width={84} height={65} unoptimized />
      <h1 className="text-3xl font-semibold text-primary">{title}</h1>
      <p className="text-sm text-pretty text-muted-foreground">{text}</p>
    </div>
  );
}

export const authCardClass = "flex w-full max-w-sm flex-col gap-5 rounded-3xl bg-white p-8 shadow-xl";
