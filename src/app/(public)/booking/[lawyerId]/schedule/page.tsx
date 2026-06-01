"use client";

import { useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { SchedulePicker } from "../_components/schedule-picker";
import { useBookingStore } from "@/stores/booking-store";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { SectionHeader } from "@/components/shared/section-header";
import type { MeetingType } from "@/types";

export default function SchedulePage({
  params,
}: {
  params: Promise<{ lawyerId: string }>;
}) {
  const { lawyerId } = use(params);
  const router = useRouter();
  const { t } = useDictionary();
  const store = useBookingStore();

  useEffect(() => {
    if (!store.service) {
      router.replace(`/booking/${lawyerId}/service`);
    }
  }, [store.service, lawyerId, router]);

  if (!store.service) return null;

  function handleSelect(
    date: string,
    startTime: string,
    endTime: string,
    meetingType: MeetingType,
  ) {
    store.setSchedule(date, startTime, endTime);
    store.setMeetingType(meetingType);
  }

  function handleContinue() {
    if (!store.date || !store.startTime) return;
    router.push(`/booking/${lawyerId}/summary`);
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title={t("booking.selectDateTime")}
        subtitle={store.service.name}
        centered={false}
      />

      <SchedulePicker
        lawyerId={lawyerId}
        service={store.service}
        initialDate={store.date}
        initialTime={store.startTime}
        initialMeetingType={store.meetingType}
        onSelect={handleSelect}
      />

      <div className="flex justify-between pt-4">
        <Button
          variant="outline"
          onClick={() => router.push(`/booking/${lawyerId}/service`)}
        >
          {t("common.back")}
        </Button>
        <Button
          size="lg"
          disabled={!store.date || !store.startTime}
          onClick={handleContinue}
        >
          {t("common.next")}
        </Button>
      </div>
    </div>
  );
}
