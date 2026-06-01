"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Check, X, CheckCircle, AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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

export default function LawyerAppointmentsPage() {
  const { t } = useDictionary();
  const { locale } = useLocale();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("today");
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["lawyer-appointments", activeTab],
    queryFn: () => bookingsApi.getLawyerAppointments({ tab: activeTab }),
  });

  const raw = data?.data as unknown;
  const bookings: Booking[] = Array.isArray(raw) ? raw : ((raw as Record<string, unknown>)?.items as Booking[]) ?? [];

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["lawyer-appointments"] });

  const approveMutation = useMutation({ mutationFn: bookingsApi.approveBooking, onSuccess: () => { invalidate(); toast.success("Approved"); }, onError: (e) => toast.error(extractErrorMessage(e)) });
  const completeMutation = useMutation({ mutationFn: bookingsApi.completeBooking, onSuccess: () => { invalidate(); toast.success("Completed"); }, onError: (e) => toast.error(extractErrorMessage(e)) });
  const noShowMutation = useMutation({ mutationFn: bookingsApi.markNoShow, onSuccess: () => { invalidate(); toast.success("Marked as no-show"); }, onError: (e) => toast.error(extractErrorMessage(e)) });
  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => bookingsApi.rejectBooking(id, reason),
    onSuccess: () => { invalidate(); setRejectId(null); setRejectReason(""); toast.success("Rejected"); },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  return (
    <div className="space-y-6">
      <SectionHeader title={t("dashboard.appointments")} centered={false} />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="today">Today</TabsTrigger>
          <TabsTrigger value="upcoming">{t("dashboard.upcoming")}</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="past">{t("dashboard.past")}</TabsTrigger>
          <TabsTrigger value="cancelled">{t("dashboard.cancelled")}</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {isLoading ? (
            <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
          ) : bookings.length === 0 ? (
            <EmptyState icon={CalendarDays} title={t("dashboard.noAppointments")} />
          ) : (
            <div className="space-y-3">
              {bookings.map((b, i) => (
                <FadeIn key={b.id} delay={i * 0.03}>
                  <Card>
                    <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                      <Avatar className="h-11 w-11 flex-shrink-0">
                        <AvatarFallback>{(b.client?.name || "?").charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium">{b.client?.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {b.service?.name} · {formatDate(b.date, "dd MMM", locale)} · {formatTimeSlot(b.startTime, b.endTime)}
                          {b.service && ` · ${formatCurrency(Number(b.service.priceAzn))}`}
                        </p>
                        {b.clientNotes && <p className="mt-1 text-xs text-muted-foreground italic">"{b.clientNotes}"</p>}
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <StatusBadge status={b.status} />
                        {b.status === "PENDING_PAYMENT" && (
                          <>
                            <Button size="sm" onClick={() => approveMutation.mutate(b.id)} disabled={approveMutation.isPending}>
                              <Check className="mr-1 h-3 w-3" /> Approve
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => setRejectId(b.id)}>
                              <X className="mr-1 h-3 w-3" /> Reject
                            </Button>
                          </>
                        )}
                        {b.status === "CONFIRMED" && (
                          <>
                            <Button size="sm" onClick={() => completeMutation.mutate(b.id)} disabled={completeMutation.isPending}>
                              <CheckCircle className="mr-1 h-3 w-3" /> Complete
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => noShowMutation.mutate(b.id)} disabled={noShowMutation.isPending}>
                              <AlertTriangle className="mr-1 h-3 w-3" /> No-Show
                            </Button>
                          </>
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

      <Dialog open={!!rejectId} onOpenChange={(open) => { if (!open) setRejectId(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Reject Booking</DialogTitle></DialogHeader>
          <Textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Reason (optional)" rows={3} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRejectId(null)}>{t("common.cancel")}</Button>
            <Button variant="destructive" disabled={rejectMutation.isPending} onClick={() => rejectId && rejectMutation.mutate({ id: rejectId, reason: rejectReason })}>
              {rejectMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Reject
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
