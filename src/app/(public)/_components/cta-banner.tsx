"use client";

import Link from "next/link";
import { Clock, ThumbsUp, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/motion/fade-in";
import { useDictionary } from "@/lib/i18n/use-dictionary";

const miniStats = [
  { icon: Clock, key: "homepage.ctaResponse" },
  { icon: ThumbsUp, key: "homepage.ctaSatisfaction" },
  { icon: MessageSquare, key: "homepage.ctaConsultations" },
];

export function CTABanner() {
  const { t } = useDictionary();

  return (
    <section className="relative overflow-hidden py-20 lg:py-28">
      <div className="absolute inset-0 bg-gradient-to-r from-gold/10 via-gold/5 to-transparent" />
      <div className="relative mx-auto max-w-7xl px-4">
        <FadeIn>
          <div className="flex flex-col items-center gap-12 lg:flex-row lg:justify-between">
            <div className="text-center lg:text-left lg:max-w-lg">
              <h2 className="text-3xl font-bold tracking-tight font-heading sm:text-4xl">
                {t("homepage.ctaTitle")}
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                {t("homepage.ctaSubtitle")}
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center lg:justify-start">
                <Button size="lg" render={<Link href="/lawyers" />}>
                  {t("homepage.getStarted")}
                </Button>
                <Button size="lg" variant="outline" render={<Link href="/about" />}>
                  {t("homepage.learnMore")}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6 lg:gap-8">
              {miniStats.map((stat) => (
                <div key={stat.key} className="text-center">
                  <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/5">
                    <stat.icon className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-sm font-semibold">{t(stat.key)}</p>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
