"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { lawyersApi } from "@/lib/api/lawyers";
import { cn } from "@/lib/utils";
import type { Service, AvailableSlot } from "@/types";

interface AvailabilityTabProps {
  lawyerId: string;
  services: Service[];
}

export function AvailabilityTab({
  lawyerId,
  services,
}: AvailabilityTabProps) {
  const { t } = useDictionary();
  const activeServices = services.filter((s) => s.isActive);
  const [selectedServiceId, setSelectedServiceId] = useState(
    activeServices[0]?.id || "",
  );
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(
    format(new Date(), "yyyy-MM"),
  );

  useEffect(() => {
    if (!selectedServiceId || !currentMonth) return;

    setLoading(true);
    lawyersApi
      .getSlots(lawyerId, currentMonth, selectedServiceId)
      .then(({ data }) => setSlots(data))
      .catch(() => setSlots([]))
      .finally(() => setLoading(false));
  }, [lawyerId, selectedServiceId, currentMonth]);

  const availableDates = new Set(
    slots
      .filter((s) => s.slots.some((slot) => slot.available))
      .map((s) => s.date),
  );

  const selectedDaySlots = selectedDate
    ? slots.find(
        (s) => s.date === format(selectedDate, "yyyy-MM-dd"),
      )?.slots || []
    : [];

  return (
    <div className="space-y-6">
      <div className="max-w-xs">
        <Select
          value={selectedServiceId}
          onValueChange={(val) => { if (val) setSelectedServiceId(val); }}
        >
          <SelectTrigger>
            <SelectValue placeholder={t("lawyers.selectService")} />
          </SelectTrigger>
          <SelectContent>
            {activeServices.map((service) => (
              <SelectItem key={service.id} value={service.id}>
                {service.name} — {service.durationMinutes}min
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <div>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            onMonthChange={(month) =>
              setCurrentMonth(format(month, "yyyy-MM"))
            }
            disabled={(date) => {
              const dateStr = format(date, "yyyy-MM-dd");
              return date < new Date() || !availableDates.has(dateStr);
            }}
            className="rounded-lg border"
          />
        </div>

        <div className="flex-1">
          <h3 className="mb-3 font-semibold">
            {t("lawyers.availableSlots")}
          </h3>
          {loading ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-10 rounded-lg" />
              ))}
            </div>
          ) : selectedDaySlots.length > 0 ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {selectedDaySlots.map((slot) => (
                <Button
                  key={slot.time}
                  variant={slot.available ? "outline" : "ghost"}
                  disabled={!slot.available}
                  className={cn(
                    slot.available &&
                      "hover:bg-gold/10 hover:border-gold hover:text-foreground",
                  )}
                >
                  {slot.time}
                </Button>
              ))}
            </div>
          ) : selectedDate ? (
            <p className="text-sm text-muted-foreground">
              {t("lawyers.noSlots")}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              {t("lawyers.selectDate")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
