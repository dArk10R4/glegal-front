"use client";

import { CheckCircle } from "lucide-react";
import { SectionHeader } from "@/components/shared/section-header";
import {
  SlideUpContainer,
  SlideUpItem,
} from "@/components/motion/slide-up";
import { useDictionary } from "@/lib/i18n/use-dictionary";

const steps = [
  { titleKey: "about.vettingStep1", descKey: "about.vettingStep1Desc" },
  { titleKey: "about.vettingStep2", descKey: "about.vettingStep2Desc" },
  { titleKey: "about.vettingStep3", descKey: "about.vettingStep3Desc" },
  { titleKey: "about.vettingStep4", descKey: "about.vettingStep4Desc" },
];

export function VettingProcess() {
  const { t } = useDictionary();

  return (
    <section className="bg-muted/50 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeader title={t("about.vettingTitle")} />

        <SlideUpContainer className="mx-auto max-w-2xl space-y-4">
          {steps.map((step, i) => (
            <SlideUpItem key={i}>
              <div className="flex items-start gap-4 rounded-xl border bg-card p-5">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gold text-gold-foreground font-bold">
                  {i + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 flex-shrink-0 text-success" />
                    <span className="font-semibold">{t(step.titleKey)}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {t(step.descKey)}
                  </p>
                </div>
              </div>
            </SlideUpItem>
          ))}
        </SlideUpContainer>
      </div>
    </section>
  );
}
