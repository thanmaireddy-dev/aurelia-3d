"use client";

import { useEffect, useState } from "react";
import { getHealth } from "@/lib/api";

type Status = "checking" | "online" | "offline";

const LABELS: Record<Status, string> = {
  checking: "Contacting the atelier",
  online: "Atelier connected",
  offline: "Atelier unavailable",
};

/** Phase 1 connectivity check between the browser and the Elysia API. */
export function ApiStatus() {
  const [status, setStatus] = useState<Status>("checking");

  useEffect(() => {
    let active = true;
    getHealth()
      .then(() => active && setStatus("online"))
      .catch(() => active && setStatus("offline"));
    return () => {
      active = false;
    };
  }, []);

  return (
    <p role="status" className="text-sm text-beige">
      {LABELS[status]}
    </p>
  );
}
