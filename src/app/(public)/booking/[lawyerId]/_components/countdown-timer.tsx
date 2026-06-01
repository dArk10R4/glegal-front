"use client";

import { useState, useEffect } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDictionary } from "@/lib/i18n/use-dictionary";

interface CountdownTimerProps {
  expiresAt: Date;
  onExpired: () => void;
}

export function CountdownTimer({ expiresAt, onExpired }: CountdownTimerProps) {
  const { t } = useDictionary();
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, expiresAt.getTime() - Date.now()),
  );

  useEffect(() => {
    const interval = setInterval(() => {
      const left = Math.max(0, expiresAt.getTime() - Date.now());
      setRemaining(left);
      if (left === 0) {
        clearInterval(interval);
        onExpired();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [expiresAt, onExpired]);

  const minutes = Math.floor(remaining / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  const isWarning = remaining < 120000;
  const isCritical = remaining < 60000;

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium",
        isCritical
          ? "bg-destructive/10 text-destructive"
          : isWarning
            ? "bg-warning/10 text-warning-foreground"
            : "bg-muted text-muted-foreground",
      )}
    >
      <Clock className="h-4 w-4" />
      <span>{t("booking.slotExpires")}</span>
      <span className="font-mono tabular-nums">
        {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
      </span>
    </div>
  );
}
