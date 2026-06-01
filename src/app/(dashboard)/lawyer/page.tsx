"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { CalendarDays, Clock, Users, MessageSquare, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { HoverLift } from "@/components/motion/hover-lift";
import { FadeIn } from "@/components/motion/fade-in";
import { SectionHeader } from "@/components/shared/section-header";

import { useAuthStore } from "@/stores/auth-store";
import { bookingsApi } from "@/lib/api/bookings";
import { chatApi } from "@/lib/api/chat";
import { lawyerDashboardApi } from "@/lib/api/lawyer-dashboard";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { useLocale } from "@/lib/i18n/use-locale";
import { formatDate, formatTimeSlot } from "@/lib/utils/format-date";
import type { Booking } from "@/types";

export default function LawyerOverviewPage() {
  const { t } = useDictionary();
  const { locale } = useLocale();
  const user = useAuthStore((s) => s.user);

  const { data: todayData, isLoading } = useQuery({
    queryKey: ["lawyer-appointments", "today"],
    queryFn: () => bookingsApi.getLawyerAppointments({ tab: "today" }),
  });

  const { data: pendingData } = useQuery({
    queryKey: ["lawyer-appointments", "pending"],
    queryFn: () => bookingsApi.getLawyerAppointments({ tab: "pending" }),
  });

  const { data: unreadChat } = useQuery({
    queryKey: ["chat", "unread"],
    queryFn: () => chatApi.getUnreadCount(),
  });

  const { data: clientsData } = useQuery({
    queryKey: ["lawyer-clients"],
    queryFn: () => lawyerDashboardApi.getClients(),
  });

  const today = todayData?.data as unknown;
  const todayList: Booking[] = Array.isArray(today) ? today : ((today as Record<string, unknown>)?.items as Booking[]) ?? [];
  const pending = pendingData?.data as unknown;
  const pendingList: Booking[] = Array.isArray(pending) ? pending : ((pending as Record<string, unknown>)?.items as Booking[]) ?? [];
  const clientsRaw = clientsData?.data as unknown;
  const clientsList = Array.isArray(clientsRaw) ? clientsRaw : ((clientsRaw as Record<string, unknown>)?.items as unknown[]) ?? [];

  const stats = [
    { icon: CalendarDays, value: todayList.length, label: t("lawyer.todayAppointments"), href: "/lawyer/appointments" },
    { icon: Clock, value: pendingList.length, label: t("lawyer.pendingApprovals"), href: "/lawyer/appointments" },
    { icon: MessageSquare, value: unreadChat?.data?.count ?? 0, label: t("dashboard.messages"), href: "/lawyer/messages" },
    { icon: Users, value: clientsList.length, label: t("lawyer.clients"), href: "/lawyer/clients" },
  ];

  return (
    <div className="space-y-8">
      <FadeIn>
        <Card className="bg-gradient-to-r from-primary/5 via-gold/5 to-transparent">
          <CardContent className="p-6">
            <h1 className="text-2xl font-bold font-heading">
              {t("dashboard.welcome")}, {user?.name?.split(" ")[0]}!
            </h1>
            <p className="mt-1 text-muted-foreground">
              {formatDate(new Date().toISOString(), "EEEE, dd MMMM yyyy", locale)}
            </p>
          </CardContent>
        </Card>
      </FadeIn>

      <FadeIn delay={0.1}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <HoverLift key={i}>
              <Link href={stat.href}>
                <Card>
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/10">
                      <stat.icon className="h-5 w-5 text-gold" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </HoverLift>
          ))}
        </div>
      </FadeIn>

      <FadeIn delay={0.2}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold font-heading">{t("lawyer.todayAppointments")}</h2>
          <Button variant="ghost" size="sm" render={<Link href="/lawyer/appointments" />}>
            {t("homepage.viewAll")} <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
        ) : todayList.length > 0 ? (
          <div className="space-y-3">
            {todayList.map((b) => (
              <Card key={b.id}>
                <CardContent className="flex items-center gap-4 p-4">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="text-sm">
                      {(b.client?.name || "?").charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{b.client?.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {b.service?.name} · {formatTimeSlot(b.startTime, b.endTime)}
                    </p>
                  </div>
                  <StatusBadge status={b.status} />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState icon={CalendarDays} title={t("dashboard.noAppointments")} />
        )}
      </FadeIn>
    </div>
  );
}
