"use client";

import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/lib/i18n/use-locale";
import { BOOKING_STATUS_LABELS } from "@/lib/utils/constants";
import { cn } from "@/lib/utils";
import type { BookingStatus, PaymentStatus } from "@/types";

const bookingColors: Record<string, string> = {
  PENDING_PAYMENT: "bg-warning/15 text-warning-foreground border-warning/30",
  CONFIRMED: "bg-success/15 text-success border-success/30",
  COMPLETED: "bg-primary/10 text-primary border-primary/20",
  CANCELLED_BY_CLIENT: "bg-destructive/10 text-destructive border-destructive/20",
  CANCELLED_BY_LAWYER: "bg-destructive/10 text-destructive border-destructive/20",
  NO_SHOW: "bg-muted text-muted-foreground border-border",
  REJECTED: "bg-destructive/10 text-destructive border-destructive/20",
};

const paymentColors: Record<string, string> = {
  PENDING: "bg-warning/15 text-warning-foreground border-warning/30",
  COMPLETED: "bg-success/15 text-success border-success/30",
  REFUNDED: "bg-primary/10 text-primary border-primary/20",
  FAILED: "bg-destructive/10 text-destructive border-destructive/20",
};

const paymentLabels: Record<string, Record<string, string>> = {
  PENDING: { az: "Gözləyir", ru: "Ожидание", en: "Pending", tr: "Bekliyor" },
  COMPLETED: { az: "Tamamlandı", ru: "Завершено", en: "Completed", tr: "Tamamlandı" },
  REFUNDED: { az: "Geri qaytarıldı", ru: "Возвращено", en: "Refunded", tr: "İade Edildi" },
  FAILED: { az: "Uğursuz", ru: "Ошибка", en: "Failed", tr: "Başarısız" },
};

interface StatusBadgeProps {
  status: BookingStatus | PaymentStatus | string;
  type?: "booking" | "payment";
  className?: string;
}

export function StatusBadge({ status, type = "booking", className }: StatusBadgeProps) {
  const { locale } = useLocale();

  const colors = type === "payment" ? paymentColors : bookingColors;
  const labels = type === "payment" ? paymentLabels : BOOKING_STATUS_LABELS;
  const label = labels[status]?.[locale] || status;
  const colorClass = colors[status] || "bg-muted text-muted-foreground";

  return (
    <Badge variant="outline" className={cn("font-medium", colorClass, className)}>
      {label}
    </Badge>
  );
}
