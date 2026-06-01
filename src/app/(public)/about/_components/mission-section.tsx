"use client";

import { Shield, Heart, Scale } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { SectionHeader } from "@/components/shared/section-header";
import { FadeIn } from "@/components/motion/fade-in";
import { useDictionary } from "@/lib/i18n/use-dictionary";

const values = [
  { icon: Scale, titleKey: "about.value1Title", descKey: "about.value1Desc" },
  { icon: Shield, titleKey: "about.value2Title", descKey: "about.value2Desc" },
  { icon: Heart, titleKey: "about.value3Title", descKey: "about.value3Desc" },
];

export function MissionSection() {
  const { t } = useDictionary();

  return (
    <section className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeader title={t("about.valuesTitle")} />

        <div className="grid gap-6 md:grid-cols-3">
          {values.map((value, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <Card className="h-full text-center">
                <CardContent className="p-6">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gold/10">
                    <value.icon className="h-7 w-7 text-gold" />
                  </div>
                  <h3 className="mb-3 text-lg font-semibold font-heading">
                    {t(value.titleKey)}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {t(value.descKey)}
                  </p>
                </CardContent>
              </Card>
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={0.4}>
          <p className="mx-auto mt-12 max-w-3xl text-center text-base leading-relaxed text-muted-foreground">
            {t("about.missionLong")}
          </p>
        </FadeIn>
      </div>
    </section>
  );
}
