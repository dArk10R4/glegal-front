"use client";

import Link from "next/link";
import {
  Users,
  Building2,
  Plane,
  Home,
  ShieldAlert,
  Receipt,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/shared/section-header";
import { HoverLift } from "@/components/motion/hover-lift";
import { FadeIn } from "@/components/motion/fade-in";
import { useDictionary } from "@/lib/i18n/use-dictionary";

const areas = [
  { key: "family", icon: Users },
  { key: "corporate", icon: Building2 },
  { key: "immigration", icon: Plane },
  { key: "property", icon: Home },
  { key: "criminal", icon: ShieldAlert },
  { key: "tax", icon: Receipt },
];

interface PracticeAreasSectionProps {
  counts?: Record<string, number>;
}

export function PracticeAreasSection({ counts }: PracticeAreasSectionProps) {
  const { t } = useDictionary();

  return (
    <section className="bg-muted/50 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeader title={t("practiceAreas.title")} />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {areas.map((area, i) => (
            <FadeIn key={area.key} delay={i * 0.05}>
              <HoverLift>
                <Link href={`/lawyers?area=${area.key}`}>
                  <Card className="cursor-pointer transition-colors hover:border-gold/50">
                    <CardContent className="flex items-center gap-4 p-5">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gold/10">
                        <area.icon className="h-6 w-6 text-gold" />
                      </div>
                      <div>
                        <h3 className="font-semibold">
                          {t(`practiceAreas.${area.key}`)}
                        </h3>
                        {counts && counts[area.key] !== undefined && (
                          <p className="text-xs text-muted-foreground">
                            {counts[area.key]} {t("homepage.lawyersAvailable")}
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </HoverLift>
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={0.4}>
          <div className="mt-10 text-center">
            <Button variant="outline" render={<Link href="/lawyers" />}>
              {t("homepage.viewAllAreas")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
