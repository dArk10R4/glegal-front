"use client";

import { Suspense, useEffect, useState, use } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle, Calendar, LayoutDashboard, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { BookingSummaryCard } from "../_components/booking-summary-card";
import { generateIcsFile } from "../_components/ics-generator";
import { useBookingStore } from "@/stores/booking-store";
import { bookingsApi } from "@/lib/api/bookings";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { SectionHeader } from "@/components/shared/section-header";
import type { Booking } from "@/types";

export default function ConfirmationPage({
  params,
}: {
  params: Promise<{ lawyerId: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-96 rounded-xl" />}>
      <ConfirmationContent params={params} />
    </Suspense>
  );
}

function ConfirmationContent({
  params,
}: {
  params: Promise<{ lawyerId: string }>;
}) {
  use(params);
  const searchParams = useSearchParams();
  const router = useRouter();
  const { t } = useDictionary();
  const store = useBookingStore();

  const bookingId = searchParams.get("bookingId") || store.bookingId;
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!bookingId) {
      router.replace("/");
      return;
    }

    bookingsApi
      .getClientBooking(bookingId)
      .then(({ data }) => setBooking(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [bookingId, router]);

  useEffect(() => {
    return () => {
      store.reset();
    };
  }, []);

  function handleDownloadIcs() {
    if (!store.lawyer || !store.service || !store.date || !store.startTime || !store.endTime) return;

    generateIcsFile({
      title: `Consultation with ${store.lawyer.user?.name}`,
      description: `${store.service.name}\n${store.clientNotes || ""}`,
      startDate: store.date,
      startTime: store.startTime,
      endTime: store.endTime,
      location:
        store.meetingType === "IN_PERSON"
          ? store.lawyer.officeAddress || undefined
          : "Online",
      meetingLink: store.lawyer.videoCallLink || undefined,
    });
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-8 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
        className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-success/10"
      >
        <CheckCircle className="h-10 w-10 text-success" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <SectionHeader title={t("booking.bookingConfirmed")} />

        {booking && (
          <p className="text-sm text-muted-foreground">
            {t("booking.reference")}: <code className="font-mono font-medium">{booking.id.slice(0, 12)}</code>
          </p>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <BookingSummaryCard />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="flex flex-col gap-3 sm:flex-row sm:justify-center"
      >
        <Button variant="outline" onClick={handleDownloadIcs}>
          <Calendar className="mr-2 h-4 w-4" />
          {t("booking.addToCalendar")}
        </Button>
        <Button render={<Link href="/dashboard" />}>
          <LayoutDashboard className="mr-2 h-4 w-4" />
          {t("booking.goToDashboard")}
        </Button>
      </motion.div>
    </div>
  );
}
