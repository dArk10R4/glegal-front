import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import {
  createOrganizationSchema,
  createWebsiteSchema,
} from "@/lib/seo/structured-data";
import { HeroSection } from "./_components/hero-section";
import { TrustBar } from "./_components/trust-bar";
import { HowItWorksSection } from "./_components/how-it-works";
import { PracticeAreasSection } from "./_components/practice-areas";
import { StatsSection } from "./_components/stats-section";
import { TestimonialsSection } from "./_components/testimonials";
import { FeaturedLawyersSection } from "./_components/featured-lawyers";
import { BlogHighlightsSection } from "./_components/blog-highlights";
import { CTABanner } from "./_components/cta-banner";
import type { Lawyer } from "@/types";

export const metadata: Metadata = {
  title: "GLegal - Azərbaycanda Hüquqi Xidmətlər Platforması",
  description:
    "Azərbaycanın aparıcı hüquqi xidmətlər platforması. Yoxlanılmış vəkilləri tapın, görüş təyin edin, onlayn məsləhət alın.",
};

const API_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/v1`;

async function getFeaturedLawyers() {
  try {
    const res = await fetch(`${API_URL}/lawyers?sortBy=rating&size=8`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data?.items ?? json.items ?? [];
  } catch {
    return [];
  }
}

async function getLatestPosts() {
  try {
    const res = await fetch(`${API_URL}/blog/latest?count=3`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data ?? json ?? [];
  } catch {
    return [];
  }
}

function countByArea(lawyers: Lawyer[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const lawyer of lawyers) {
    for (const area of (lawyer.practiceAreas || []) as string[]) {
      counts[area] = (counts[area] || 0) + 1;
    }
  }
  return counts;
}

export default async function HomePage() {
  const [lawyers, posts] = await Promise.all([
    getFeaturedLawyers(),
    getLatestPosts(),
  ]);

  const areaCounts = countByArea(lawyers);

  return (
    <>
      <HeroSection />
      <TrustBar />
      <HowItWorksSection />
      <PracticeAreasSection counts={areaCounts} />
      <StatsSection />
      <TestimonialsSection />
      <FeaturedLawyersSection lawyers={lawyers} />
      <BlogHighlightsSection posts={posts} />
      <CTABanner />
      <JsonLd data={createOrganizationSchema()} />
      <JsonLd data={createWebsiteSchema()} />
    </>
  );
}
