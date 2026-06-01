"use client";

import { Suspense, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { CalendarDays, Video, MapPin, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionHeader } from "@/components/shared/section-header";
import { FadeIn } from "@/components/motion/fade-in";

import { bookingsApi } from "@/lib/api/bookings";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { useLocale } from "@/lib/i18n/use-locale";
import { formatDate, formatTimeSlot } from "@/lib/utils/format-date";
import { formatCurrency } from "@/lib/utils/format-currency";
import { extractErrorMessage } from "@/lib/utils";
import type { Booking } from "@/types";

export default function AppointmentsPage() {
  const { t } = useDictionary();
  const { locale } = useLocale();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("upcoming");
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["bookings", activeTab],
    queryFn: () => bookingsApi.getClientBookings({ status: activeTab }),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => bookingsApi.cancelBooking(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      setCancelId(null);
      setCancelReason("");
      toast.success(t("common.confirm"));
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  });

  const raw = data?.data as unknown;
  const bookings: Booking[] = Array.isArray(raw) ? raw : ((raw as Record<string, unknown>)?.items as Booking[]) ?? [];

  return (
    <div className="space-y-6">
      <SectionHeader as="h1" title={t("dashboard.appointments")} centered={false} />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="upcoming">{t("dashboard.upcoming")}</TabsTrigger>
          <TabsTrigger value="past">{t("dashboard.past")}</TabsTrigger>
          <TabsTrigger value="CANCELLED_BY_CLIENT">{t("dashboard.cancelled")}</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-24 rounded-xl" />
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title={t("dashboard.noAppointments")}
              action={
                <Button render={<Link href="/lawyers" />}>
                  {t("dashboard.browseLaywers")}
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {bookings.map((booking, i) => (
                <FadeIn key={booking.id} delay={i * 0.05}>
                  <Card>
                    <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                      <Avatar className="h-12 w-12 flex-shrink-0">
                        <AvatarFallback className="font-semibold">
                          {(booking.lawyer?.user?.name || "?").charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium">{booking.lawyer?.user?.name}</p>
                        <p className="text-sm text-muted-foreground">{booking.service?.name}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <CalendarDays className="h-3.5 w-3.5" />
                            {formatDate(booking.date, "dd MMM yyyy", locale)}
                          </span>
                          <span>{formatTimeSlot(booking.startTime, booking.endTime)}</span>
                          <span className="flex items-center gap-1">
                            {booking.meetingType === "ONLINE" ? <Video className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
                          </span>
                          {booking.service && (
                            <span className="font-medium text-foreground">
                              {formatCurrency(Number(booking.service.priceAzn))}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={booking.status} />
                        {(booking.status === "CONFIRMED" || booking.status === "PENDING_PAYMENT") && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCancelId(booking.id)}
                          >
                            <X className="mr-1 h-3 w-3" />
                            {t("common.cancel")}
                          </Button>
                        )}
                        {booking.status === "COMPLETED" && !booking.review && (
                          <Button
                            variant="outline"
                            size="sm"
                            render={<Link href={`/dashboard/reviews?bookingId=${booking.id}`} />}
                          >
                            {t("dashboard.reviews")}
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </FadeIn>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={!!cancelId} onOpenChange={(open) => { if (!open) setCancelId(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("common.cancel")}</DialogTitle>
            <DialogDescription>Are you sure you want to cancel this appointment?</DialogDescription>
          </DialogHeader>
          <Textarea
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Reason (optional)"
            rows={3}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCancelId(null)}>
              {t("common.back")}
            </Button>
            <Button
              variant="destructive"
              disabled={cancelMutation.isPending}
              onClick={() => cancelId && cancelMutation.mutate(cancelId)}
            >
              {cancelMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("common.confirm")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
