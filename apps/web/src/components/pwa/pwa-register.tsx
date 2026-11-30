"use client";

import * as React from "react";
import { captureInstallPrompt } from "@/lib/install";

/** Registers the service worker (offline support + installable app) and keeps the install prompt. */
export function PwaRegister() {
  React.useEffect(() => {
    captureInstallPrompt();
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => undefined);
    }
  }, []);
  return null;
}
