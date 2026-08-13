"use client";

import { useEffect } from "react";

const DEV_ENABLED = process.env.NEXT_PUBLIC_ENABLE_PWA_DEV === "1";

export function SwRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }
    if (process.env.NODE_ENV !== "production" && !DEV_ENABLED) {
      return;
    }
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .catch((error) => {
        console.error("[PWA] service worker registration failed", error);
      });
  }, []);

  return null;
}
