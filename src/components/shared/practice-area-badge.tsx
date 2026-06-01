"use client";

import { Badge } from "@/components/ui/badge";
import { PRACTICE_AREA_LABELS } from "@/lib/utils/constants";
import { useLocale } from "@/lib/i18n/use-locale";
import { cn } from "@/lib/utils";

interface PracticeAreaBadgeProps {
  area: string;
  size?: "sm" | "default";
  className?: string;
}

export function PracticeAreaBadge({
  area,
  size = "default",
  className,
}: PracticeAreaBadgeProps) {
  const { locale } = useLocale();
  const label =
    PRACTICE_AREA_LABELS[area]?.[locale] ||
    PRACTICE_AREA_LABELS[area]?.["en"] ||
    area;

  return (
    <Badge
      variant="secondary"
      className={cn(size === "sm" && "text-xs px-1.5 py-0", className)}
    >
      {label}
    </Badge>
  );
}
