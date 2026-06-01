"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/motion/fade-in";
import { useDictionary } from "@/lib/i18n/use-dictionary";

export function AboutCTA() {
  const { t } = useDictionary();

  return (
    <section className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 text-center">
        <FadeIn>
          <h2 className="text-3xl font-bold tracking-tight font-heading sm:text-4xl">
            {t("about.ctaTitle")}
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            {t("about.ctaSubtitle")}
          </p>
          <div className="mt-8">
            <Button size="lg" render={<Link href="/lawyers" />}>
              {t("hero.findLawyer")}
            </Button>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
