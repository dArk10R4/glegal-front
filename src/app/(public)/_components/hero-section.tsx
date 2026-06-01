"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FadeIn } from "@/components/motion/fade-in";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { Scale, Search, Users } from "lucide-react";

export function HeroSection() {
  const { t } = useDictionary();
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    router.push(query.trim() ? `/lawyers?q=${encodeURIComponent(query.trim())}` : "/lawyers");
  }

  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,oklch(0.3_0.05_265),transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,oklch(0.75_0.12_80/0.08),transparent_50%)]" />

      <div className="relative mx-auto max-w-7xl px-4 py-24 sm:py-32 lg:py-40">
        <div className="mx-auto max-w-3xl text-center">
          <FadeIn delay={0.1}>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/5 px-4 py-1.5 text-sm">
              <Scale className="h-4 w-4 text-gold" />
              <span>GLegal</span>
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <h1 className="text-4xl font-bold tracking-tight font-heading sm:text-5xl lg:text-6xl">
              {t("hero.title")}
            </h1>
          </FadeIn>

          <FadeIn delay={0.3}>
            <p className="mt-6 text-lg text-primary-foreground/70 sm:text-xl">
              {t("hero.subtitle")}
            </p>
          </FadeIn>

          <FadeIn delay={0.4}>
            <form
              onSubmit={handleSearch}
              className="mx-auto mt-10 flex max-w-lg flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("hero.searchPlaceholder")}
                  aria-label={t("hero.searchPlaceholder")}
                  className="h-11 pl-9 bg-background text-foreground rounded-xl"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="bg-gold text-gold-foreground hover:bg-gold/90 rounded-xl"
              >
                <Search className="mr-2 h-4 w-4" />
                {t("hero.searchButton")}
              </Button>
            </form>
          </FadeIn>

          <FadeIn delay={0.5}>
            <div className="mt-8 flex items-center justify-center gap-3 text-sm text-primary-foreground/60">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-primary bg-gold/20 text-xs font-bold text-gold"
                  >
                    <Users className="h-3.5 w-3.5" />
                  </div>
                ))}
              </div>
              <span>{t("hero.socialProof")}</span>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
