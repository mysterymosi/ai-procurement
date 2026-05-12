"use client";

import { useEffect, useRef } from "react";

/** Fire-and-forget welcome email once profiles.welcome_sent_at is null. */
export function DashboardWelcomeEffect() {
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    // return;
    fetch("/api/email/welcome", { method: "POST" }).catch(() => {
      /* optional email path */
    });
  }, []);

  return null;
}
