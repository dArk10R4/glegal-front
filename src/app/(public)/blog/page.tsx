import { Suspense } from "react";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo/metadata";
import { PostCard } from "./_components/post-card";
import { CategoryFilter } from "./_components/category-filter";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen } from "lucide-react";
import type { BlogPost, PaginatedResponse } from "@/types";

export const metadata: Metadata = createMetadata({
  title: "Bloq",
  description: "Hüquqi məqalələr, yeniliklər və faydalı məsləhətlər",
  path: "/blog",
});

const API_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/v1`;

async function fetchPosts(
  params: Record<string, string | undefined>,
): Promise<PaginatedResponse<BlogPost>> {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) searchParams.set(key, value);
  }

  try {
    const res = await fetch(`${API_URL}/blog?${searchParams.toString()}`, {
      next: { revalidate: 600 },
    });
    if (!res.ok) return { items: [], total: 0, page: 1, size: 20, pages: 0 };
    const json = await res.json();
    return json.data ?? json;
  } catch {
    return { items: [], total: 0, page: 1, size: 20, pages: 0 };
  }
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : undefined;
  const q = typeof params.q === "string" ? params.q : undefined;
  const page = typeof params.page === "string" ? params.page : undefined;

  const data = await fetchPosts({ category, q, page, size: "12" });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold tracking-tight font-heading">
        Bloq
      </h1>

      <Suspense fallback={<Skeleton className="h-8 w-full max-w-md mb-8" />}>
        <div className="mb-8">
          <CategoryFilter />
        </div>
      </Suspense>

      {data.items.length === 0 ? (
        <EmptyState icon={BookOpen} title="Məqalə tapılmadı" />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
