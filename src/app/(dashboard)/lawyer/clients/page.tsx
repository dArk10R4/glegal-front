"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionHeader } from "@/components/shared/section-header";
import { FadeIn } from "@/components/motion/fade-in";
import { lawyerDashboardApi } from "@/lib/api/lawyer-dashboard";
import { useDictionary } from "@/lib/i18n/use-dictionary";

export default function ClientsPage() {
  const { t } = useDictionary();
  const { data, isLoading } = useQuery({
    queryKey: ["lawyer-clients"],
    queryFn: () => lawyerDashboardApi.getClients(),
  });

  const raw = data?.data as unknown;
  const clients = Array.isArray(raw) ? raw : ((raw as Record<string, unknown>)?.items as Record<string, unknown>[]) ?? [];

  return (
    <div className="space-y-6">
      <SectionHeader title={t("lawyer.clients")} centered={false} />
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : clients.length === 0 ? (
        <EmptyState icon={Users} title={t("common.noResults")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clients.map((client: Record<string, unknown>, i: number) => (
            <FadeIn key={client.id as string} delay={i * 0.03}>
              <Link href={`/lawyer/clients/${client.id}`}>
                <Card className="cursor-pointer hover:bg-accent/50 transition-colors">
                  <CardContent className="flex items-center gap-3 p-4">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback>{((client.name as string) || "?").charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="font-medium truncate">{client.name as string}</p>
                      <p className="text-sm text-muted-foreground truncate">{client.email as string}</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </FadeIn>
          ))}
        </div>
      )}
    </div>
  );
}
