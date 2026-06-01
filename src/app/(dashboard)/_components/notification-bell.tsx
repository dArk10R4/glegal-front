"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CalendarCheck,
  CalendarX,
  CheckCircle,
  Clock,
  FileText,
  MessageSquare,
  PenTool,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNotificationStore } from "@/stores/notification-store";
import { notificationsApi } from "@/lib/api/notifications";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { formatRelativeTime } from "@/lib/utils/format-date";
import { useLocale } from "@/lib/i18n/use-locale";
import { cn } from "@/lib/utils";
import type { Notification, NotificationType } from "@/types";

const typeIcons: Partial<Record<NotificationType, typeof Bell>> = {
  BOOKING_CONFIRMED: CalendarCheck,
  BOOKING_CANCELLED: CalendarX,
  PAYMENT_CONFIRMED: CheckCircle,
  REMINDER_24H: Clock,
  REMINDER_1H: Bell,
  NEW_MESSAGE: MessageSquare,
  DOCUMENT_SHARED: FileText,
  SIGNATURE_REQUESTED: PenTool,
  REVIEW_RECEIVED: Star,
};

function getNotificationRoute(n: Notification): string {
  const data = n.data as Record<string, string>;
  switch (n.type) {
    case "NEW_MESSAGE":
      return data.conversationId ? `/dashboard/messages/${data.conversationId}` : "/dashboard/messages";
    case "DOCUMENT_SHARED":
    case "SIGNATURE_REQUESTED":
    case "DOCUMENT_SIGNED":
      return "/dashboard/documents";
    case "PAYMENT_CONFIRMED":
      return "/dashboard/payments";
    case "REVIEW_RECEIVED":
      return "/dashboard/reviews";
    default:
      return "/dashboard/appointments";
  }
}

export function NotificationBell() {
  const { t } = useDictionary();
  const { locale } = useLocale();
  const router = useRouter();
  const { unreadCount, setUnreadCount, decrementUnread, clearUnread } = useNotificationStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    notificationsApi.getUnreadCount().then(({ data }) => setUnreadCount(data.count)).catch(() => {});
    notificationsApi.getNotifications({ page: 1, limit: 10 }).then(({ data }) => {
      setNotifications(data.items || []);
    }).catch(() => {});

    const interval = setInterval(() => {
      notificationsApi.getUnreadCount().then(({ data }) => setUnreadCount(data.count)).catch(() => {});
    }, 30000);
    return () => clearInterval(interval);
  }, [setUnreadCount]);

  const handleMarkAllRead = async () => {
    await notificationsApi.markAllAsRead();
    clearUnread();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleClick = async (n: Notification) => {
    if (!n.isRead) {
      await notificationsApi.markAsRead(n.id);
      decrementUnread();
      setNotifications((prev) => prev.map((x) => x.id === n.id ? { ...x, isRead: true } : x));
    }
    router.push(getNotificationRoute(n));
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="relative" />}>
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold px-1">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between p-3">
          <span className="font-semibold text-sm">Notifications</span>
          {unreadCount > 0 && (
            <Button variant="ghost" size="xs" onClick={handleMarkAllRead}>
              Mark all read
            </Button>
          )}
        </div>
        <DropdownMenuSeparator />
        {notifications.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">
            No notifications
          </div>
        ) : (
          notifications.map((n) => {
            const Icon = typeIcons[n.type as NotificationType] || Bell;
            return (
              <DropdownMenuItem
                key={n.id}
                onClick={() => handleClick(n)}
                className={cn("flex items-start gap-3 p-3 cursor-pointer", !n.isRead && "bg-accent/50")}
              >
                <Icon className="h-4 w-4 mt-0.5 flex-shrink-0 text-muted-foreground" />
                <div className="flex-1 min-w-0">
                  <p className={cn("text-sm line-clamp-1", !n.isRead && "font-medium")}>{n.title}</p>
                  <p className="text-xs text-muted-foreground line-clamp-1">{n.body}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatRelativeTime(n.createdAt, locale)}
                  </p>
                </div>
                {!n.isRead && <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />}
              </DropdownMenuItem>
            );
          })
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
