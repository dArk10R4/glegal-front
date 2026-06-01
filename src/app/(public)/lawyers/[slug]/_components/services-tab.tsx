"use client";

import Link from "next/link";
import { Clock, Video, MapPin, Repeat } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { useLocale } from "@/lib/i18n/use-locale";
import { formatCurrency } from "@/lib/utils/format-currency";
import { MEETING_TYPE_LABELS } from "@/lib/utils/constants";
import type { Lawyer, Service } from "@/types";

interface ServicesTabProps {
  services: Service[];
  lawyer: Lawyer;
}

const meetingIcons = {
  ONLINE: Video,
  IN_PERSON: MapPin,
  BOTH: Video,
};

export function ServicesTab({ services, lawyer }: ServicesTabProps) {
  const { t } = useDictionary();
  const { locale } = useLocale();

  const activeServices = services.filter((s) => s.isActive);

  if (activeServices.length === 0) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        {t("lawyers.noResults")}
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {activeServices.map((service) => {
        const MeetingIcon = meetingIcons[service.meetingType] || Video;
        return (
          <Card key={service.id}>
            <CardContent className="p-5 space-y-3">
              <div className="flex items-start justify-between">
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

              <div className="flex items-center justify-between pt-2">
                <p className="text-lg font-bold">
                  {formatCurrency(Number(service.priceAzn))}
                </p>
                <Button
                  size="sm"
                  render={
                    <Link href={`/booking/${lawyer.id}/service`} />
                  }
                >
                  {t("booking.bookService")}
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
