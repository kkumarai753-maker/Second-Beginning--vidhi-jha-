"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, Phone, X, Send } from "lucide-react";
import { waUrl } from "@/lib/utils";
import { QUICK_MESSAGES } from "@/lib/wa-messages";

const QUICK = [
  { label: "I want to become a member", text: QUICK_MESSAGES.join },
  { label: "Tell me about upcoming events", text: QUICK_MESSAGES.events },
  { label: "Membership fee & timings", text: QUICK_MESSAGES.fee },
  { label: "Careers / volunteering", text: QUICK_MESSAGES.careers },
  { label: "I have a different question", text: QUICK_MESSAGES.general },
];

/** Floating WhatsApp helper with ready-made messages — one tap opens WhatsApp. */
export function WhatsAppFab({ number, phone }: { number: string; phone?: string }) {
  const [open, setOpen] = React.useState(false);
  const [nudge, setNudge] = React.useState(false);

  React.useEffect(() => {
    const t = setTimeout(() => setNudge(true), 6000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Chat with Second Beginning on WhatsApp"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5"
          >
            <div className="flex items-center gap-3 bg-forest-800 px-5 py-4 text-white">
              <span className="grid size-11 place-items-center rounded-full bg-white/15">
                <MessageCircle className="size-6" aria-hidden />
              </span>
              <div className="leading-tight">
                <p className="font-serif text-lg font-semibold">Second Beginning</p>
                <p className="text-sm text-forest-100">Usually replies within a few hours</p>
              </div>
            </div>
            <div className="flex flex-col gap-2 bg-[#efeae2] p-4">
              <p className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-[0.95rem] shadow-sm">
                Namaste! How can we help you today? Tap a message to send it on WhatsApp.
              </p>
              {QUICK.map((q) => (
                <a
                  key={q.label}
                  href={waUrl(number, q.text)}
                  target="_blank"
                  rel="noopener"
                  className="flex items-center justify-between gap-3 rounded-xl border border-forest-800/15 bg-white px-4 py-3 text-left font-bold text-forest-800 transition hover:bg-forest-100"
                >
                  {q.label}
                  <Send className="size-4 shrink-0" aria-hidden />
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {phone && !open && (
        <motion.a
          href={`tel:${phone.replace(/[^\d+]/g, "")}`}
          aria-label={`Call us at ${phone}`}
          title={`Call ${phone}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.95 }}
          className="mr-1.5 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_10px_30px_-8px_rgba(60,24,84,0.7)] ring-2 ring-white"
        >
          <Phone className="size-6" aria-hidden />
        </motion.a>
      )}
      <div className="flex items-center gap-3">
        <AnimatePresence>
          {nudge && !open && (
            <motion.button
              type="button"
              onClick={() => setOpen(true)}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              className="hidden rounded-full bg-white px-4 py-2.5 text-sm font-bold text-forest-800 shadow-lg ring-1 ring-black/5 sm:block cursor-pointer"
            >
              Questions? Chat with us
            </motion.button>
          )}
        </AnimatePresence>
        <motion.button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label={open ? "Close WhatsApp chat" : "Chat with us on WhatsApp"}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.95 }}
          className="relative grid size-16 place-items-center rounded-full bg-whatsapp text-white shadow-[0_10px_30px_-8px_rgba(31,168,85,0.7)] cursor-pointer"
        >
          {!open && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-whatsapp/40 [animation-duration:2.5s]" />}
          {open ? <X className="size-7" /> : <MessageCircle className="size-8" />}
        </motion.button>
      </div>
    </div>
  );
}
