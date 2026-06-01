import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo/metadata";
import { JsonLd } from "@/components/seo/json-ld";
import { createBreadcrumbSchema } from "@/lib/seo/structured-data";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { FirmHeader } from "./_components/firm-header";
import { TeamGrid } from "./_components/team-grid";
import type { Firm } from "@/types";

const API_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/v1`;

async function fetchFirm(slug: string): Promise<Firm | null> {
  try {
    const res = await fetch(`${API_URL}/firms/${slug}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data ?? json;
  } catch {
    return null;
  }
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const firm = await fetchFirm(slug);
  if (!firm) return { title: "Firm Not Found" };

  return createMetadata({
    title: firm.name,
    description: firm.description?.slice(0, 155) || `${firm.name} hüquq şirkəti`,
    path: `/firms/${slug}`,
  });
}

export default async function FirmProfilePage({ params }: Props) {
  const { slug } = await params;
  const firm = await fetchFirm(slug);

  if (!firm) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs
        items={[
          { label: "Ana Səhifə", href: "/" },
          { label: firm.name },
        ]}
        className="mb-6"
      />
      <FirmHeader firm={firm} />
      {firm.lawyers && firm.lawyers.length > 0 && (
        <TeamGrid lawyers={firm.lawyers} />
      )}
      <JsonLd
        data={createBreadcrumbSchema([
          { name: "Ana Səhifə", url: "/" },
          { name: firm.name, url: `/firms/${slug}` },
        ])}
      />
    </div>
  );
}
