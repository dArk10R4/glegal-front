"use client";

import { Award, ShieldCheck, Banknote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { SectionHeader } from "@/components/shared/section-header";
import { FadeIn } from "@/components/motion/fade-in";
import { useDictionary } from "@/lib/i18n/use-dictionary";

const reasons = [
  { icon: Award, titleKey: "about.why1Title", descKey: "about.why1Desc" },
  { icon: ShieldCheck, titleKey: "about.why2Title", descKey: "about.why2Desc" },
  { icon: Banknote, titleKey: "about.why3Title", descKey: "about.why3Desc" },
];

export function WhyChooseUs() {
  const { t } = useDictionary();

  return (
    <section className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeader title={t("about.whyTitle")} />

        <div className="grid gap-6 md:grid-cols-3">
          {reasons.map((reason, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <Card className="h-full">
                <CardContent className="p-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/5">
                    <reason.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="mb-2 font-semibold font-heading">
                    {t(reason.titleKey)}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {t(reason.descKey)}
                  </p>
                </CardContent>
              </Card>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
