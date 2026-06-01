import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo/metadata";
import { JsonLd } from "@/components/seo/json-ld";
import { createFAQSchema } from "@/lib/seo/structured-data";
import { AboutHero } from "./_components/about-hero";
import { MissionSection } from "./_components/mission-section";
import { AboutStats } from "./_components/about-stats";
import { VettingProcess } from "./_components/vetting-process";
import { WhyChooseUs } from "./_components/why-choose-us";
import { FAQSection } from "./_components/faq-section";
import { AboutCTA } from "./_components/about-cta";

export const metadata: Metadata = createMetadata({
  title: "Haqqımızda",
  description:
    "GLegal haqqında - Azərbaycanın aparıcı hüquqi xidmətlər platforması",
  path: "/about",
});

const faqData = [
  {
    question: "How does GLegal vet its lawyers?",
    answer:
      "Every lawyer goes through bar license verification, document review, a personal interview, and ongoing performance monitoring.",
  },
  {
    question: "Is the consultation guaranteed?",
    answer:
      "Yes, all sessions are confirmed and paid. If you're unsatisfied, our refund policy covers you.",
  },
  {
    question: "How can I pay?",
    answer:
      "We accept bank cards (Visa/Mastercard), m10 mobile payment, and bank transfers.",
  },
  {
    question: "Can I cancel an appointment?",
    answer:
      "Cancel 24 hours ahead for a full refund. Less than 24 hours gets a 50% refund.",
  },
  {
    question: "Are online consultations available?",
    answer:
      "Yes, most lawyers offer both online video consultations and in-person meetings.",
  },
  {
    question: "How quickly can I get a consultation?",
    answer:
      "Most lawyers respond within 2 hours. You can often book a same-day or next-day appointment.",
  },
];

export default function AboutPage() {
  return (
    <div>
      <AboutHero />
      <MissionSection />
      <AboutStats />
      <VettingProcess />
      <WhyChooseUs />
      <FAQSection />
      <AboutCTA />
      <JsonLd data={createFAQSchema(faqData)} />
    </div>
  );
}
