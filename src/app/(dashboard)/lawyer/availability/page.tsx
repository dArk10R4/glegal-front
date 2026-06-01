"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Plus, X, Loader2, CalendarX } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader } from "@/components/shared/section-header";

import { availabilityApi, type WeeklySchedule } from "@/lib/api/availability";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { extractErrorMessage } from "@/lib/utils";
import type { TimeSlot } from "@/types";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function AvailabilityPage() {
  const { t } = useDictionary();
  const queryClient = useQueryClient();

  const { data: scheduleData, isLoading } = useQuery({
    queryKey: ["lawyer-availability"],
    queryFn: () => availabilityApi.getSchedule(),
  });

  const { data: blockedData } = useQuery({
    queryKey: ["lawyer-blocked-dates"],
    queryFn: () => availabilityApi.getBlockedDates(),
  });

  const [schedule, setSchedule] = useState<Record<number, { startTime: string; endTime: string }[]>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (scheduleData?.data) {
      const raw = scheduleData.data as unknown;
      if (raw && typeof raw === "object" && !Array.isArray(raw)) {
        setSchedule(raw as Record<number, { startTime: string; endTime: string }[]>);
      }
    }
  }, [scheduleData]);

  const blockedDates: TimeSlot[] = (blockedData?.data as TimeSlot[]) ?? [];

  const blockMutation = useMutation({
    mutationFn: (date: string) => availabilityApi.blockDate(date),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lawyer-blocked-dates"] });
      toast.success("Date blocked");
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  });

  const unblockMutation = useMutation({
    mutationFn: (date: string) => availabilityApi.unblockDate(date),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lawyer-blocked-dates"] });
      toast.success("Date unblocked");
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  });

  async function saveSchedule() {
    setSaving(true);
    try {
      const slots = Object.entries(schedule).flatMap(([day, daySlots]) =>
        daySlots.map((s) => ({ dayOfWeek: Number(day), startTime: s.startTime, endTime: s.endTime })),
      );
      await availabilityApi.updateSchedule({ slots, bufferMinutes: 15 });
      queryClient.invalidateQueries({ queryKey: ["lawyer-availability"] });
      toast.success(t("common.save"));
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
    setSaving(false);
  }

  function addSlot(day: number) {
    setSchedule((prev) => ({
      ...prev,
      [day]: [...(prev[day] || []), { startTime: "09:00", endTime: "17:00" }],
    }));
  }

  function removeSlot(day: number, idx: number) {
    setSchedule((prev) => ({
      ...prev,
      [day]: (prev[day] || []).filter((_, i) => i !== idx),
    }));
  }

  function updateSlot(day: number, idx: number, field: "startTime" | "endTime", value: string) {
    setSchedule((prev) => ({
      ...prev,
      [day]: (prev[day] || []).map((s, i) => (i === idx ? { ...s, [field]: value } : s)),
    }));
  }

  if (isLoading) return <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>;

  return (
    <div className="space-y-8">
      <SectionHeader title={t("lawyer.availability")} centered={false} />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Weekly Schedule</CardTitle>
          <Button onClick={saveSchedule} disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t("common.save")}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {DAYS.map((day, dayIdx) => (
            <div key={dayIdx} className="flex items-start gap-4">
              <span className="w-10 pt-2 text-sm font-medium text-muted-foreground">{day}</span>
              <div className="flex-1 space-y-2">
                {(schedule[dayIdx] || []).map((slot, slotIdx) => (
                  <div key={slotIdx} className="flex items-center gap-2">
                    <Input
                      type="time"
                      value={slot.startTime}
                      onChange={(e) => updateSlot(dayIdx, slotIdx, "startTime", e.target.value)}
                      className="w-28"
                    />
                    <span className="text-muted-foreground">—</span>
                    <Input
                      type="time"
                      value={slot.endTime}
                      onChange={(e) => updateSlot(dayIdx, slotIdx, "endTime", e.target.value)}
                      className="w-28"
                    />
                    <Button variant="ghost" size="icon-sm" onClick={() => removeSlot(dayIdx, slotIdx)}>
                      <X className="h-3.5 w-3.5 text-destructive" />
                    </Button>
                  </div>
                ))}
                <Button variant="ghost" size="sm" onClick={() => addSlot(dayIdx)}>
                  <Plus className="mr-1 h-3 w-3" /> Add
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Blocked Dates</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 lg:flex-row">
          <Calendar
            mode="single"
            onSelect={(d) => d && blockMutation.mutate(format(d, "yyyy-MM-dd"))}
            disabled={(d) => d < new Date()}
            className="rounded-lg border"
          />
          <div className="flex-1">
            {blockedDates.length === 0 ? (
              <p className="text-sm text-muted-foreground">No blocked dates</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {blockedDates.map((slot) => (
                  <Badge key={slot.id} variant="secondary" className="gap-1 pr-1">
                    <CalendarX className="h-3 w-3" />
                    {slot.blockedDate ? format(new Date(slot.blockedDate), "dd MMM yyyy") : "—"}
                    <button onClick={() => slot.blockedDate && unblockMutation.mutate(format(new Date(slot.blockedDate), "yyyy-MM-dd"))}>
                      <X className="h-3 w-3 ml-1 hover:text-destructive" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
