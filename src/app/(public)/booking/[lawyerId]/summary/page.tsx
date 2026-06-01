"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

import { BookingSummaryCard } from "../_components/booking-summary-card";
import { AuthGateModal } from "../_components/auth-gate-modal";
import { useBookingStore } from "@/stores/booking-store";
import { useAuthStore } from "@/stores/auth-store";
import { bookingsApi } from "@/lib/api/bookings";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { extractErrorMessage } from "@/lib/utils";
import { SectionHeader } from "@/components/shared/section-header";

export default function SummaryPage({
  params,
}: {
  params: Promise<{ lawyerId: string }>;
}) {
  const { lawyerId } = use(params);
  const router = useRouter();
  const { t } = useDictionary();
  const store = useBookingStore();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!store.date || !store.service) {
      router.replace(`/booking/${lawyerId}/service`);
    }
  }, [store.date, store.service, lawyerId, router]);

  if (!store.date || !store.service) return null;

  async function handleSubmit() {
    if (!store.lawyerId || !store.service || !store.date || !store.startTime || !store.meetingType) return;

    setSubmitting(true);
    try {
      const { data: booking } = await bookingsApi.create({
        lawyerId: store.lawyerId,
        serviceId: store.service.id,
        date: store.date,
        startTime: store.startTime,
        meetingType: store.meetingType,
        clientNotes: store.clientNotes || undefined,
        idempotencyKey: crypto.randomUUID(),
      });
      store.setBookingId(booking.id, booking.createdAt);
      router.push(`/booking/${lawyerId}/payment?bookingId=${booking.id}`);
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
    setSubmitting(false);
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title={t("booking.summary")}
        centered={false}
      />

      {!isAuthLoading && (
        <AuthGateModal open={!isAuthenticated} />
      )}

      <BookingSummaryCard />

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="notes">{t("booking.notes")}</Label>
          <Textarea
            id="notes"
            value={store.clientNotes}
            onChange={(e) => store.setClientNotes(e.target.value)}
            placeholder={t("booking.notes")}
            rows={4}
            maxLength={2000}
          />
        </div>

        <label className="flex items-start gap-3 cursor-pointer">
          <Checkbox
            checked={termsAccepted}
            onCheckedChange={(c) => setTermsAccepted(!!c)}
            className="mt-0.5"
          />
          <span className="text-sm">{t("booking.termsAgree")}</span>
        </label>
      </div>

      <div className="flex justify-between pt-4">
        <Button
          variant="outline"
          onClick={() => router.push(`/booking/${lawyerId}/schedule`)}
        >
          {t("common.back")}
        </Button>
        <Button
          size="lg"
          disabled={!termsAccepted || !isAuthenticated || submitting}
          onClick={handleSubmit}
        >
          {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {t("booking.proceedPayment")}
        </Button>
      </div>
    </div>
  );
}
