"use client";

import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ArrowRight, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LawyerCard } from "@/components/shared/lawyer-card";
import { SectionHeader } from "@/components/shared/section-header";
import { FadeIn } from "@/components/motion/fade-in";
import { EmptyState } from "@/components/shared/empty-state";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import type { Lawyer } from "@/types";

interface FeaturedLawyersProps {
  lawyers: Lawyer[];
}

export function FeaturedLawyersSection({ lawyers }: FeaturedLawyersProps) {
  const { t } = useDictionary();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const useCarousel = lawyers.length >= 3;
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    loop: true,
    slidesToScroll: 1,
    active: useCarousel,
  });

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => {
      setCanScrollPrev(emblaApi.canScrollPrev());
      setCanScrollNext(emblaApi.canScrollNext());
    };
    emblaApi.on("select", onSelect);
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  if (lawyers.length === 0) {
    return (
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeader title={t("homepage.featuredLawyers")} />
          <EmptyState icon={Users} title={t("common.noResults")} />
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeader title={t("homepage.featuredLawyers")} />

        <FadeIn>
          {useCarousel ? (
            <div className="relative">
              <div className="overflow-hidden" ref={emblaRef}>
                <div className="-ml-4 flex" suppressHydrationWarning>
                  {mounted && lawyers.map((lawyer) => (
                    <div
                      key={lawyer.id}
                      className="min-w-0 flex-[0_0_100%] pl-4 md:flex-[0_0_50%] lg:flex-[0_0_33.333%]"
                    >
                      <LawyerCard lawyer={lawyer} />
                    </div>
                  ))}
                </div>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={scrollPrev}
                disabled={!canScrollPrev}
                className="absolute -left-4 top-1/2 -translate-y-1/2 rounded-full shadow-lg hidden md:flex"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={scrollNext}
                disabled={!canScrollNext}
                className="absolute -right-4 top-1/2 -translate-y-1/2 rounded-full shadow-lg hidden md:flex"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" suppressHydrationWarning>
              {mounted && lawyers.map((lawyer) => (
                <LawyerCard key={lawyer.id} lawyer={lawyer} />
              ))}
            </div>
          )}
        </FadeIn>

        <FadeIn delay={0.2}>
          <div className="mt-10 text-center">
            <Button variant="outline" render={<Link href="/lawyers" />}>
              {t("homepage.viewAllLawyers")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
