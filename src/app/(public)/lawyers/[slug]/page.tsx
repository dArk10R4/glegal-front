import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo/metadata";
import { JsonLd } from "@/components/seo/json-ld";
import {
  createLawyerSchema,
  createBreadcrumbSchema,
} from "@/lib/seo/structured-data";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { LawyerProfileContent } from "./profile-content";
import type { Lawyer, Service, Review, PaginatedResponse } from "@/types";

const API_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/v1`;

async function fetchLawyer(slug: string): Promise<Lawyer | null> {
  try {
    const res = await fetch(`${API_URL}/lawyers/${slug}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data ?? json;
  } catch {
    return null;
  }
}

async function fetchServices(lawyerId: string): Promise<Service[]> {
  try {
    const res = await fetch(`${API_URL}/lawyers/${lawyerId}/services`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data ?? json ?? [];
  } catch {
    return [];
  }
}

async function fetchReviews(
  lawyerId: string,
): Promise<PaginatedResponse<Review>> {
  try {
    const res = await fetch(
      `${API_URL}/lawyers/${lawyerId}/reviews?page=1&size=5`,
      { next: { revalidate: 600 } },
    );
    if (!res.ok) return { items: [], total: 0, page: 1, size: 5, pages: 0 };
    const json = await res.json();
    return json.data ?? json;
  } catch {
    return { items: [], total: 0, page: 1, size: 5, pages: 0 };
  }
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lawyer = await fetchLawyer(slug);
  if (!lawyer) return { title: "Lawyer Not Found" };

  return createMetadata({
    title: lawyer.user?.name || "Lawyer",
    description:
      lawyer.bio?.slice(0, 155) || `Vəkil ${lawyer.user?.name} haqqında`,
    path: `/lawyers/${slug}`,
    type: "profile",
  });
}

export default async function LawyerProfilePage({ params }: Props) {
  const { slug } = await params;
  const lawyer = await fetchLawyer(slug);

  if (!lawyer) notFound();

  const [services, reviews] = await Promise.all([
    fetchServices(lawyer.id),
    fetchReviews(lawyer.id),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs
        items={[
          { label: "Vəkillər", href: "/lawyers" },
          { label: lawyer.user?.name || "Vəkil" },
        ]}
        className="mb-6"
      />

      <LawyerProfileContent
        lawyer={lawyer}
        services={services}
        initialReviews={reviews}
      />

      <JsonLd data={createLawyerSchema(lawyer, reviews.items)} />
      <JsonLd
        data={createBreadcrumbSchema([
          { name: "Ana Səhifə", url: "/" },
          { name: "Vəkillər", url: "/lawyers" },
          { name: lawyer.user?.name || "", url: `/lawyers/${slug}` },
        ])}
      />
    </div>
  );
}
