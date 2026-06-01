"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  CalendarDays,
  MessageSquare,
  FileText,
  Bell,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { HoverLift } from "@/components/motion/hover-lift";
import { FadeIn } from "@/components/motion/fade-in";
import { useAuthStore } from "@/stores/auth-store";
import { bookingsApi } from "@/lib/api/bookings";
import { chatApi } from "@/lib/api/chat";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { useLocale } from "@/lib/i18n/use-locale";
import { formatDate, formatTimeSlot } from "@/lib/utils/format-date";

export default function DashboardOverviewPage() {
  const { t } = useDictionary();
  const { locale } = useLocale();
  const user = useAuthStore((s) => s.user);

  const { data: bookings, isLoading: bookingsLoading } = useQuery({
    queryKey: ["bookings", "upcoming"],
    queryFn: () => bookingsApi.getClientBookings({ status: "upcoming" }),
  });

  const { data: unreadChat } = useQuery({
    queryKey: ["chat", "unread"],
    queryFn: () => chatApi.getUnreadCount(),
  });

  const rawBookings = bookings?.data as unknown;
  const upcomingList: import("@/types").Booking[] = Array.isArray(rawBookings) ? rawBookings : ((rawBookings as Record<string, unknown>)?.items as import("@/types").Booking[]) ?? [];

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
          {[
            { icon: CalendarDays, value: Array.isArray(upcomingList) ? upcomingList.length : 0, label: t("dashboard.appointments"), href: "/dashboard/appointments" },
            { icon: MessageSquare, value: unreadChat?.data?.count ?? 0, label: t("dashboard.messages"), href: "/dashboard/messages" },
            { icon: FileText, value: "—", label: t("dashboard.documents"), href: "/dashboard/documents" },
            { icon: Bell, value: "—", label: "Notifications", href: "/dashboard" },
          ].map((stat, i) => (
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
          <h2 className="text-lg font-semibold font-heading">{t("dashboard.upcoming")}</h2>
          <Button variant="ghost" size="sm" render={<Link href="/dashboard/appointments" />}>
            {t("homepage.viewAll")} <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </div>

        {bookingsLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
        ) : Array.isArray(upcomingList) && upcomingList.length > 0 ? (
          <div className="space-y-3">
            {upcomingList.slice(0, 5).map((b) => {
              return (
                <Card key={b.id}>
                  <CardContent className="flex items-center gap-4 p-4">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="text-sm">
                        {(b.lawyer?.user?.name || "?").charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{b.lawyer?.user?.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {b.service?.name} · {formatDate(b.date, "dd MMM", locale)} · {formatTimeSlot(b.startTime, b.endTime)}
                      </p>
                    </div>
                    <StatusBadge status={b.status} />
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={CalendarDays}
            title={t("dashboard.noAppointments")}
            action={
              <Button render={<Link href="/lawyers" />}>
                {t("dashboard.browseLaywers")}
              </Button>
            }
          />
        )}
      </FadeIn>
    </div>
  );
}
