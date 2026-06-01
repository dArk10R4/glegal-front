"use client";

import Link from "next/link";
import { Search, CalendarDays, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/shared/section-header";
import {
  SlideUpContainer,
  SlideUpItem,
} from "@/components/motion/slide-up";
import { FadeIn } from "@/components/motion/fade-in";
import { useDictionary } from "@/lib/i18n/use-dictionary";

const steps = [
  { icon: Search, titleKey: "howItWorks.step1Title", descKey: "howItWorks.step1Desc" },
  { icon: CalendarDays, titleKey: "howItWorks.step2Title", descKey: "howItWorks.step2Desc" },
  { icon: MessageCircle, titleKey: "howItWorks.step3Title", descKey: "howItWorks.step3Desc" },
];

export function HowItWorksSection() {
  const { t } = useDictionary();

  return (
    <section className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeader title={t("howItWorks.title")} />

        <SlideUpContainer className="grid gap-8 md:grid-cols-3">
          {steps.map((step, i) => (
            <SlideUpItem key={i} className="relative text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/5">
                <step.icon className="h-7 w-7 text-primary" />
              </div>
              <div className="absolute left-0 top-8 hidden h-0.5 w-full bg-border md:block -z-10" />
              <div className="mx-auto mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-gold text-gold-foreground text-sm font-bold">
                {i + 1}
              </div>
              <h3 className="mb-2 text-lg font-semibold font-heading">
                {t(step.titleKey)}
              </h3>
              <p className="text-sm text-muted-foreground">
                {t(step.descKey)}
              </p>
            </SlideUpItem>
          ))}
        </SlideUpContainer>

        <FadeIn delay={0.3}>
          <div className="mt-12 text-center">
            <Button size="lg" render={<Link href="/lawyers" />}>
              {t("homepage.getStarted")}
            </Button>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
