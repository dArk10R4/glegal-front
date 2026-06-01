"use client";

import { useQueryState, parseAsInteger } from "nuqs";
import { Pagination } from "@/components/shared/pagination";

interface PaginationClientProps {
  currentPage: number;
  totalPages: number;
}

export function PaginationClient({
  currentPage,
  totalPages,
}: PaginationClientProps) {
  const [, setPage] = useQueryState(
    "page",
    parseAsInteger.withDefault(1).withOptions({ shallow: false }),
  );

  return (
    <Pagination
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={setPage}
    />
  );
}
