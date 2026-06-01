"use client";

import { Quote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { RatingStars } from "@/components/shared/rating-stars";
import { SectionHeader } from "@/components/shared/section-header";
import { FadeIn } from "@/components/motion/fade-in";
import { useDictionary } from "@/lib/i18n/use-dictionary";

const testimonials = [
  { quoteKey: "homepage.testimonial1Quote", authorKey: "homepage.testimonial1Author", areaKey: "homepage.testimonial1Area", rating: 5 },
  { quoteKey: "homepage.testimonial2Quote", authorKey: "homepage.testimonial2Author", areaKey: "homepage.testimonial2Area", rating: 5 },
  { quoteKey: "homepage.testimonial3Quote", authorKey: "homepage.testimonial3Author", areaKey: "homepage.testimonial3Area", rating: 4 },
];

export function TestimonialsSection() {
  const { t } = useDictionary();

  return (
    <section className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeader title={t("homepage.testimonialTitle")} />

        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((item, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <Card className="h-full">
                <CardContent className="p-6">
                  <Quote className="mb-4 h-8 w-8 text-gold/30" />
                  <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                    {t(item.quoteKey)}
                  </p>
                  <RatingStars rating={item.rating} size="sm" className="mb-3" />
                  <div>
                    <p className="text-sm font-semibold">{t(item.authorKey)}</p>
                    <p className="text-xs text-muted-foreground">{t(item.areaKey)}</p>
                  </div>
                </CardContent>
              </Card>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
