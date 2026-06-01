"use client";

import { Check, Clock, Video, MapPin, Repeat } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils/format-currency";
import { MEETING_TYPE_LABELS } from "@/lib/utils/constants";
import { useLocale } from "@/lib/i18n/use-locale";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { cn } from "@/lib/utils";
import type { Service } from "@/types";

const meetingIcons = { ONLINE: Video, IN_PERSON: MapPin, BOTH: Video };

interface ServiceCardProps {
  service: Service;
  selected: boolean;
  onSelect: () => void;
}

export function ServiceCard({ service, selected, onSelect }: ServiceCardProps) {
  const { locale } = useLocale();
  const { t } = useDictionary();
  const MeetingIcon = meetingIcons[service.meetingType] || Video;

  return (
    <button onClick={onSelect} className="w-full text-left">
      <Card
        className={cn(
          "transition-all cursor-pointer",
          selected
            ? "ring-2 ring-gold border-gold/50"
            : "hover:border-foreground/20",
        )}
      >
        <CardContent className="relative p-5 space-y-3">
          {selected && (
            <div className="absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded-full bg-gold">
              <Check className="h-3.5 w-3.5 text-gold-foreground" />
            </div>
          )}

          <div className="flex items-start justify-between pr-8">
            <h3 className="font-semibold">{service.name}</h3>
            <Badge variant="secondary" className="flex-shrink-0 gap-1">
              <MeetingIcon className="h-3 w-3" />
              {MEETING_TYPE_LABELS[service.meetingType]?.[locale]}
            </Badge>
          </div>

          {service.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {service.description}
            </p>
          )}

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {service.durationMinutes} {t("booking.minutes")}
            </span>
            {service.isRecurring && (
              <span className="flex items-center gap-1">
                <Repeat className="h-3.5 w-3.5" />
                {service.recurrenceType}
              </span>
            )}
          </div>

          <p className="text-lg font-bold">
            {formatCurrency(Number(service.priceAzn))}
          </p>
        </CardContent>
      </Card>
    </button>
  );
}
