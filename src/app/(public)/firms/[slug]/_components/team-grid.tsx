"use client";

import { LawyerCard } from "@/components/shared/lawyer-card";
import { SectionHeader } from "@/components/shared/section-header";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import type { Lawyer } from "@/types";

interface TeamGridProps {
  lawyers: Lawyer[];
}

export function TeamGrid({ lawyers }: TeamGridProps) {
  const { t } = useDictionary();

  return (
    <section>
      <SectionHeader
        title={t("firms.teamMembers")}
        centered={false}
        className="mb-6"
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {lawyers.map((lawyer) => (
          <LawyerCard key={lawyer.id} lawyer={lawyer} />
        ))}
      </div>
    </section>
  );
}
