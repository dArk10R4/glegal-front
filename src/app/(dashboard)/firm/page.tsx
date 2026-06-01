"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Building2, Users, Settings } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader } from "@/components/shared/section-header";
import { HoverLift } from "@/components/motion/hover-lift";
import { FadeIn } from "@/components/motion/fade-in";
import { PracticeAreaBadge } from "@/components/shared/practice-area-badge";
import { firmsApi } from "@/lib/api/firms";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import type { Firm } from "@/types";

export default function FirmOverviewPage() {
  const { t } = useDictionary();
  const { data, isLoading } = useQuery({
    queryKey: ["firm-profile"],
    queryFn: () => firmsApi.getProfile(),
  });

  const firm = data?.data as Firm | undefined;

  if (isLoading) return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>;
  if (!firm) return <div className="text-center py-10 text-muted-foreground">No firm found</div>;

  return (
    <div className="space-y-6">
      <FadeIn>
        <Card className="bg-gradient-to-r from-primary/5 via-gold/5 to-transparent">
          <CardContent className="p-6">
            <h1 className="text-2xl font-bold font-heading">{firm.name}</h1>
            {firm.description && <p className="mt-2 text-muted-foreground">{firm.description}</p>}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(firm.practiceAreas as string[]).map((area) => (
                <PracticeAreaBadge key={area} area={area} />
              ))}
            </div>
          </CardContent>
        </Card>
      </FadeIn>

      <div className="grid gap-4 sm:grid-cols-2">
        <HoverLift>
          <Link href="/firm/profile">
            <Card><CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/10"><Settings className="h-6 w-6 text-gold" /></div>
              <div><p className="font-semibold">{t("firm.profile")}</p><p className="text-sm text-muted-foreground">Edit firm details</p></div>
            </CardContent></Card>
          </Link>
        </HoverLift>
        <HoverLift>
          <Link href="/firm/members">
            <Card><CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/10"><Users className="h-6 w-6 text-gold" /></div>
              <div><p className="font-semibold">{t("firm.members")}</p><p className="text-sm text-muted-foreground">Manage team</p></div>
            </CardContent></Card>
          </Link>
        </HoverLift>
      </div>
    </div>
  );
}
