"use client";

import { FadeIn } from "@/components/motion/fade-in";
import { useDictionary } from "@/lib/i18n/use-dictionary";

export function AboutHero() {
  const { t } = useDictionary();

  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,oklch(0.3_0.05_265),transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,oklch(0.75_0.12_80/0.08),transparent_50%)]" />

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:py-28 lg:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <FadeIn>
            <h1 className="text-4xl font-bold tracking-tight font-heading sm:text-5xl">
              {t("about.title")}
            </h1>
          </FadeIn>
          <FadeIn delay={0.15}>
            <p className="mt-6 text-lg leading-relaxed text-primary-foreground/70 sm:text-xl">
              {t("about.heroSubtitle")}
            </p>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
