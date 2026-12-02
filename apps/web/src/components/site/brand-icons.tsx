/* eslint-disable @next/next/no-img-element */
import { cn } from "@/lib/utils";

/** Official-looking WhatsApp and call icons (supplied by the client) used on every WhatsApp / call button. */
export function WaIcon({ className }: { className?: string }) {
  return <img src="/icons/whatsapp.png" alt="" aria-hidden width={48} height={48} className={cn("size-6 shrink-0 rounded-full", className)} />;
}

export function CallIcon({ className }: { className?: string }) {
  return <img src="/icons/call.png" alt="" aria-hidden width={48} height={48} className={cn("size-6 shrink-0 rounded-full", className)} />;
}
