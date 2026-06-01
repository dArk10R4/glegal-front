"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SectionHeader } from "@/components/shared/section-header";
import { useDictionary } from "@/lib/i18n/use-dictionary";

const faqKeys = [
  { q: "about.faq1Q", a: "about.faq1A" },
  { q: "about.faq2Q", a: "about.faq2A" },
  { q: "about.faq3Q", a: "about.faq3A" },
  { q: "about.faq4Q", a: "about.faq4A" },
  { q: "about.faq5Q", a: "about.faq5A" },
  { q: "about.faq6Q", a: "about.faq6A" },
];

export function FAQSection() {
  const { t } = useDictionary();

  return (
    <section className="bg-muted/50 py-20 lg:py-28">
      <div className="mx-auto max-w-3xl px-4">
        <SectionHeader title={t("about.faqTitle")} />

        <Accordion className="w-full">
          {faqKeys.map((item, i) => (
            <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger className="text-left font-medium">
                {t(item.q)}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">
                {t(item.a)}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
