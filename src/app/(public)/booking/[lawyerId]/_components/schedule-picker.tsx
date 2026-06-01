"use client";

import { useState, useEffect } from "react";
import { format, addMinutes, parse } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { lawyersApi } from "@/lib/api/lawyers";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { useLocale } from "@/lib/i18n/use-locale";
import { MEETING_TYPE_LABELS } from "@/lib/utils/constants";
import { cn } from "@/lib/utils";
import { MeetingType } from "@/types";
import type { Service, AvailableSlot } from "@/types";

interface SchedulePickerProps {
  lawyerId: string;
  service: Service;
  initialDate?: string | null;
  initialTime?: string | null;
  initialMeetingType?: MeetingType | null;
  onSelect: (
    date: string,
    startTime: string,
    endTime: string,
    meetingType: MeetingType,
  ) => void;
}

function calculateEndTime(startTime: string, durationMinutes: number): string {
  const base = parse(startTime, "HH:mm", new Date());
  return format(addMinutes(base, durationMinutes), "HH:mm");
}

export function SchedulePicker({
  lawyerId,
  service,
  initialDate,
  initialTime,
  initialMeetingType,
  onSelect,
}: SchedulePickerProps) {
  const { t } = useDictionary();
  const { locale } = useLocale();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    initialDate ? new Date(initialDate) : undefined,
  );
  const [selectedTime, setSelectedTime] = useState<string | null>(
    initialTime || null,
  );
  const [meetingType, setMeetingType] = useState<MeetingType>(
    initialMeetingType || (service.meetingType === MeetingType.BOTH ? MeetingType.ONLINE : service.meetingType),
  );
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(format(new Date(), "yyyy-MM"));

  useEffect(() => {
    setLoading(true);
    lawyersApi
      .getSlots(lawyerId, currentMonth, service.id)
      .then(({ data }) => setSlots(data))
      .catch(() => setSlots([]))
      .finally(() => setLoading(false));
  }, [lawyerId, service.id, currentMonth]);

  const availableDates = new Set(
    slots.filter((s) => s.slots.some((sl) => sl.available)).map((s) => s.date),
  );

  const daySlots = selectedDate
    ? slots.find((s) => s.date === format(selectedDate, "yyyy-MM-dd"))?.slots || []
    : [];

  function handleTimeSelect(time: string) {
    setSelectedTime(time);
    const endTime = calculateEndTime(time, service.durationMinutes);
    onSelect(format(selectedDate!, "yyyy-MM-dd"), time, endTime, meetingType);
  }

  function handleMeetingTypeChange(type: string) {
    setMeetingType(type as MeetingType);
    if (selectedTime && selectedDate) {
      const endTime = calculateEndTime(selectedTime, service.durationMinutes);
      onSelect(format(selectedDate, "yyyy-MM-dd"), selectedTime, endTime, type as MeetingType);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-6 lg:flex-row">
        <div>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(d) => {
              setSelectedDate(d ?? undefined);
              setSelectedTime(null);
            }}
            onMonthChange={(m) => setCurrentMonth(format(m, "yyyy-MM"))}
            disabled={(date) => {
              const ds = format(date, "yyyy-MM-dd");
              return date < new Date() || !availableDates.has(ds);
            }}
            className="rounded-lg border"
          />
        </div>

        <div className="flex-1">
          <h3 className="mb-3 font-semibold">{t("lawyers.availableSlots")}</h3>
          {loading ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-10 rounded-lg" />
              ))}
            </div>
          ) : daySlots.length > 0 ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {daySlots.map((slot) => (
                <Button
                  key={slot.time}
                  variant={selectedTime === slot.time ? "default" : "outline"}
                  disabled={!slot.available}
                  onClick={() => handleTimeSelect(slot.time)}
                  className={cn(
                    selectedTime === slot.time && "bg-gold text-gold-foreground hover:bg-gold/90",
                    slot.available && selectedTime !== slot.time && "hover:bg-gold/10 hover:border-gold",
                  )}
                >
                  {slot.time}
                </Button>
              ))}
            </div>
          ) : selectedDate ? (
            <p className="text-sm text-muted-foreground">{t("lawyers.noSlots")}</p>
          ) : (
            <p className="text-sm text-muted-foreground">{t("lawyers.selectDate")}</p>
          )}
        </div>
      </div>

      {service.meetingType === "BOTH" && selectedTime && (
        <div className="space-y-3">
          <Label className="font-medium">{t("booking.meetingType")}</Label>
          <RadioGroup value={meetingType} onValueChange={handleMeetingTypeChange}>
            <div className="flex gap-4">
              {(["ONLINE", "IN_PERSON"] as const).map((type) => (
                <label
                  key={type}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <RadioGroupItem value={type} />
                  <span className="text-sm">
                    {MEETING_TYPE_LABELS[type]?.[locale]}
                  </span>
                </label>
              ))}
            </div>
          </RadioGroup>
        </div>
      )}
    </div>
  );
}
