import type { WithContext, Organization, WebSite, Article, BreadcrumbList, FAQPage } from "schema-dts";
import type { Lawyer, BlogPost, Review } from "@/types";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001";

export function createOrganizationSchema(): WithContext<Organization> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "GLegal",
    url: APP_URL,
    logo: `${APP_URL}/images/logo.png`,
    description: "Azərbaycanın aparıcı hüquqi xidmətlər platforması",
    address: {
      "@type": "PostalAddress",
      addressCountry: "AZ",
      addressLocality: "Bakı",
    },
    sameAs: [],
  };
}

export function createWebsiteSchema(): WithContext<WebSite> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "GLegal",
    url: APP_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${APP_URL}/lawyers?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    } as unknown as WithContext<WebSite>["potentialAction"],
  };
}

export function createLawyerSchema(
  lawyer: Lawyer & { user?: { name: string; avatarUrl?: string | null } },
  reviews?: Review[],
) {
  return {
    "@context": "https://schema.org" as const,
    "@type": "LegalService" as const,
    name: lawyer.user?.name || "",
    url: `${APP_URL}/lawyers/${lawyer.slug}`,
    image: lawyer.user?.avatarUrl || undefined,
    description: lawyer.bio || undefined,
    address: lawyer.officeAddress
      ? {
          "@type": "PostalAddress" as const,
          streetAddress: lawyer.officeAddress,
          addressCountry: "AZ",
        }
      : undefined,
    aggregateRating:
      lawyer.reviewCount > 0
        ? {
            "@type": "AggregateRating" as const,
            ratingValue: String(lawyer.ratingAvg),
            reviewCount: lawyer.reviewCount,
            bestRating: "5",
            worstRating: "1",
          }
        : undefined,
    review: reviews?.slice(0, 5).map((r) => ({
      "@type": "Review" as const,
      reviewRating: {
        "@type": "Rating" as const,
        ratingValue: String(r.rating),
        bestRating: "5",
      },
      reviewBody: r.comment || undefined,
      datePublished: r.createdAt,
    })),
  };
}

export function createArticleSchema(post: BlogPost): WithContext<Article> {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt || undefined,
    image: post.thumbnailUrl || undefined,
    author: {
      "@type": "Person",
      name: post.authorName,
    },
    publisher: {
      "@type": "Organization",
      name: "GLegal",
      logo: {
        "@type": "ImageObject",
        url: `${APP_URL}/images/logo.png`,
      },
    },
    datePublished: post.publishedAt || post.createdAt,
    dateModified: post.updatedAt,
    url: `${APP_URL}/blog/${post.slug}`,
  };
}

export function createBreadcrumbSchema(
  items: { name: string; url: string }[],
): WithContext<BreadcrumbList> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem" as const,
      position: index + 1,
      name: item.name,
      item: `${APP_URL}${item.url}`,
    })),
  };
}

export function createFAQSchema(
  questions: { question: string; answer: string }[],
): WithContext<FAQPage> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((q) => ({
      "@type": "Question" as const,
      name: q.question,
      acceptedAnswer: {
        "@type": "Answer" as const,
        text: q.answer,
      },
    })),
  };
}
