import { Suspense } from "react";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo/metadata";
import { loadLawyerSearchParams } from "./search-params";
import { SearchBar } from "./_components/search-bar";
import { SortSelect } from "./_components/sort-select";
import { FiltersSidebar } from "./_components/filters-sidebar";
import { FiltersMobile } from "./_components/filters-mobile";
import { LawyerGrid } from "./_components/lawyer-grid";
import { Pagination } from "@/components/shared/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { PaginationClient } from "./_components/pagination-client";
import type { Lawyer, PaginatedResponse } from "@/types";

export const metadata: Metadata = createMetadata({
  title: "Vəkillər Kataloqu",
  description:
    "Azərbaycanın ən yaxşı vəkillərini tapın. Sahə, dil, qiymət və reytinqə görə axtarın.",
  path: "/lawyers",
});

const API_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/v1`;

async function fetchLawyers(
  params: Record<string, string | number | boolean | null | undefined>,
): Promise<PaginatedResponse<Lawyer>> {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value != null && value !== "") {
      searchParams.set(key, String(value));
    }
  }

  try {
    const res = await fetch(`${API_URL}/lawyers?${searchParams.toString()}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok)
      return { items: [], total: 0, page: 1, size: 20, pages: 0 };
    const json = await res.json();
    return json.data ?? json;
  } catch {
    return { items: [], total: 0, page: 1, size: 20, pages: 0 };
  }
}

export default async function LawyersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = await loadLawyerSearchParams(searchParams);

  const apiParams: Record<string, string | number | boolean | null> = {
    q: filters.q || null,
    area: filters.area || null,
    lang: filters.lang || null,
    location: filters.location || null,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    minRating: filters.minRating,
    experienceMin: filters.experienceMin,
    experienceMax: filters.experienceMax,
    sortBy: filters.sortBy,
    page: filters.page,
    size: 20,
  };

  const data = await fetchLawyers(apiParams);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold tracking-tight font-heading">
        Vəkillər Kataloqu
      </h1>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Suspense fallback={<Skeleton className="h-10 w-full max-w-md" />}>
          <div className="w-full max-w-md">
            <SearchBar />
          </div>
        </Suspense>
        <div className="flex items-center gap-3">
          <Suspense fallback={null}>
            <FiltersMobile />
            <SortSelect />
          </Suspense>
        </div>
      </div>

      <div className="flex gap-8">
        <Suspense fallback={null}>
          <FiltersSidebar />
        </Suspense>
        <div className="flex-1 space-y-6">
          <LawyerGrid lawyers={data.items} />
          {data.pages > 1 && (
            <Suspense fallback={null}>
              <PaginationWrapper
                currentPage={data.page}
                totalPages={data.pages}
              />
            </Suspense>
          )}
        </div>
      </div>
    </div>
  );
}

function PaginationWrapper({
  currentPage,
  totalPages,
}: {
  currentPage: number;
  totalPages: number;
}) {
  return <PaginationClient currentPage={currentPage} totalPages={totalPages} />;
}
