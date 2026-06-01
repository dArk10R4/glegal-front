"use client";

import { LawyerCard } from "@/components/shared/lawyer-card";
import { EmptyState } from "@/components/shared/empty-state";
import {
  SlideUpContainer,
  SlideUpItem,
} from "@/components/motion/slide-up";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import type { Lawyer } from "@/types";

interface LawyerGridProps {
  lawyers: Lawyer[];
}

export function LawyerGrid({ lawyers }: LawyerGridProps) {
  const { t } = useDictionary();

  if (lawyers.length === 0) {
    return (
      <EmptyState
        title={t("lawyers.noResults")}
        description={t("lawyers.resetFilters")}
      />
    );
  }

  return (
    <SlideUpContainer className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {lawyers.map((lawyer) => (
        <SlideUpItem key={lawyer.id}>
          <LawyerCard lawyer={lawyer} />
        </SlideUpItem>
      ))}
    </SlideUpContainer>
  );
}
