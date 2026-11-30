"use client";

import * as React from "react";
import { Download, Share, SquarePlus, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useInstall } from "@/lib/install";
import { cn } from "@/lib/utils";

/** "Install the app" — uses the browser prompt on Android/desktop and shows simple steps on iPhone. */
export function InstallAppButton({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const { canPrompt, installed, isIOS, install } = useInstall();
  const [help, setHelp] = React.useState(false);

  if (installed)
    return (
      <p className={cn("inline-flex items-center gap-2 text-sm font-bold", tone === "light" ? "text-lavender-100" : "text-forest-800", className)}>
        <CheckCircle2 className="size-4" aria-hidden /> App installed on this device
      </p>
    );

  const onClick = async () => {
    if (canPrompt) {
      const ok = await install();
      if (ok) toast.success("Second Beginning app installed — find it on your home screen.");
      return;
    }
    setHelp((h) => !h);
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "inline-flex h-12 w-fit items-center gap-2 rounded-full px-5 font-bold transition cursor-pointer outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60",
          tone === "light" ? "bg-white text-primary hover:bg-lavender-100" : "bg-primary text-primary-foreground hover:bg-primary/90",
        )}
      >
        <Download className="size-5" aria-hidden /> Install our app
      </button>
      {help && (
        <div className={cn("max-w-xs rounded-xl p-3 text-sm", tone === "light" ? "bg-white/10 text-lavender-100" : "bg-lavender-50 text-foreground")}>
          {isIOS ? (
            <p>
              On iPhone: tap <Share className="inline size-4 align-[-3px]" aria-label="Share" /> <b>Share</b> in Safari, then{" "}
              <SquarePlus className="inline size-4 align-[-3px]" aria-hidden /> <b>Add to Home Screen</b>.
            </p>
          ) : (
            <p>
              Open your browser menu <b>⋮</b> and choose <b>Install app</b> or <b>Add to Home screen</b>.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
