"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ChevronLeft, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { SectionHeader } from "@/components/shared/section-header";
import { lawyerDashboardApi } from "@/lib/api/lawyer-dashboard";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { useLocale } from "@/lib/i18n/use-locale";
import { formatDate, formatTimeSlot } from "@/lib/utils/format-date";
import { formatCurrency } from "@/lib/utils/format-currency";
import type { Booking } from "@/types";

export default function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useDictionary();
  const { locale } = useLocale();

  const { data, isLoading } = useQuery({
    queryKey: ["lawyer-client", id],
    queryFn: () => lawyerDashboardApi.getClient(id),
  });

  const clientData = data?.data as Record<string, unknown> | undefined;
  const client = (clientData?.client ?? clientData) as Record<string, unknown> | undefined;
  const bookings = ((clientData?.bookings ?? []) as Booking[]);

  if (isLoading) return <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>;

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: t("lawyer.clients"), href: "/lawyer/clients" }, { label: (client?.name as string) || "Client" }]} />

      <Card>
        <CardContent className="flex items-center gap-4 p-6">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="text-xl font-bold">{((client?.name as string) || "?").charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h2 className="text-xl font-bold">{client?.name as string}</h2>
            <p className="text-sm text-muted-foreground">{client?.email as string}</p>
            {client?.phone ? <p className="text-sm text-muted-foreground">{String(client.phone)}</p> : null}
          </div>
          <Button variant="outline" render={<Link href="/lawyer/messages" />}>
            <MessageSquare className="mr-2 h-4 w-4" /> Message
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">Booking History</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {bookings.length === 0 ? (
            <p className="text-sm text-muted-foreground">No bookings yet</p>
          ) : (
            bookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <p className="text-sm font-medium">{b.service?.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(b.date, "dd MMM yyyy", locale)} · {formatTimeSlot(b.startTime, b.endTime)}
                    {b.service && ` · ${formatCurrency(Number(b.service.priceAzn))}`}
                  </p>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
