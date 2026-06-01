"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { BadgeCheck, Calendar, Clock, MapPin, Video } from "lucide-react";
import { formatCurrency } from "@/lib/utils/format-currency";
import { formatDate, formatTimeSlot } from "@/lib/utils/format-date";
import { MEETING_TYPE_LABELS } from "@/lib/utils/constants";
import { useLocale } from "@/lib/i18n/use-locale";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { useBookingStore } from "@/stores/booking-store";

export function BookingSummaryCard() {
  const store = useBookingStore();
  const { locale } = useLocale();
  const { t } = useDictionary();

  if (!store.lawyer || !store.service || !store.date || !store.startTime) {
    return null;
  }

  const meetingIcon = store.meetingType === "IN_PERSON" ? MapPin : Video;
  const MIcon = meetingIcon;

  return (
    <div className="rounded-xl bg-card/80 backdrop-blur-md ring-1 ring-foreground/5 p-6 space-y-4">
      <div className="flex items-center gap-3">
        <Avatar className="h-12 w-12">
          <AvatarFallback className="font-semibold">
            {store.lawyer.user?.name?.charAt(0)?.toUpperCase() || "?"}
          </AvatarFallback>
        </Avatar>
        <div>
          <div className="flex items-center gap-1.5">
            <h3 className="font-semibold">{store.lawyer.user?.name}</h3>
            {store.lawyer.isVerified && (
              <BadgeCheck className="h-4 w-4 text-gold" />
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {store.service.name}
          </p>
        </div>
      </div>

      <div className="grid gap-3 text-sm">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span>{formatDate(store.date, "dd MMMM yyyy", locale)}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span>
            {formatTimeSlot(store.startTime, store.endTime!)} (
            {store.service.durationMinutes} {t("booking.minutes")})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <MIcon className="h-4 w-4 text-muted-foreground" />
          <span>
            {store.meetingType &&
              MEETING_TYPE_LABELS[store.meetingType]?.[locale]}
          </span>
        </div>
      </div>

      <div className="border-t pt-4 flex items-center justify-between">
        <span className="text-sm text-muted-foreground">
          {t("booking.totalAmount")}
        </span>
        <span className="text-xl font-bold">
          {formatCurrency(Number(store.service.priceAzn))}
        </span>
      </div>
    </div>
  );
}
