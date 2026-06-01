"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionHeader } from "@/components/shared/section-header";
import { FadeIn } from "@/components/motion/fade-in";

import { chatApi } from "@/lib/api/chat";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { useLocale } from "@/lib/i18n/use-locale";
import { formatRelativeTime } from "@/lib/utils/format-date";
import { cn } from "@/lib/utils";
import type { Conversation } from "@/types";

export default function MessagesPage() {
  const { t } = useDictionary();
  const { locale } = useLocale();

  const { data, isLoading } = useQuery({
    queryKey: ["conversations"],
    queryFn: () => chatApi.getConversations(),
  });

  const conversations: Conversation[] = data?.data ?? [];
  const sorted = [...conversations].sort((a, b) =>
    (b.lastMessageAt || b.createdAt).localeCompare(a.lastMessageAt || a.createdAt),
  );

  return (
    <div className="space-y-6">
      <SectionHeader as="h1" title={t("dashboard.messages")} centered={false} />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <EmptyState icon={MessageSquare} title={t("common.noResults")} />
      ) : (
        <div className="space-y-2">
          {sorted.map((conv, i) => {
            const lawyerName = conv.lawyer?.user?.name || "Lawyer";
            return (
              <FadeIn key={conv.id} delay={i * 0.03}>
                <Link href={`/dashboard/messages/${conv.id}`}>
                  <Card className="cursor-pointer transition-colors hover:bg-accent/50">
                    <CardContent className="flex items-center gap-4 p-4">
                      <Avatar className="h-11 w-11">
                        <AvatarFallback className="font-semibold">
                          {lawyerName.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium">{lawyerName}</p>
                        <p className="text-sm text-muted-foreground truncate">
                          {conv.lastMessageAt
                            ? formatRelativeTime(conv.lastMessageAt, locale)
                            : "No messages yet"}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </FadeIn>
            );
          })}
        </div>
      )}
    </div>
  );
}
