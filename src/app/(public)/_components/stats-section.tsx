"use client";

import { AnimatedCounter } from "@/components/motion/counter";
import { FadeIn } from "@/components/motion/fade-in";
import { useDictionary } from "@/lib/i18n/use-dictionary";

const stats = [
  { value: 200, suffix: "+", labelKey: "stats.lawyers" },
  { value: 5000, suffix: "+", labelKey: "stats.consultations" },
  { value: 4.8, suffix: "", labelKey: "stats.rating", isDecimal: true },
  { value: 10, suffix: "+", labelKey: "stats.cities" },
];

export function StatsSection() {
  const { t } = useDictionary();

  return (
    <section className="bg-primary py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4">
        <FadeIn>
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.labelKey} className="text-center">
                <div className="text-3xl font-bold text-gold sm:text-4xl">
                  <AnimatedCounter
                    value={stat.value}
                    suffix={stat.suffix}
                    duration={2}
                  />
                </div>
                <p className="mt-2 text-sm text-primary-foreground/70">
                  {t(stat.labelKey)}
                </p>
              </div>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
