"use client";

import { Building2, Globe, MapPin } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PracticeAreaBadge } from "@/components/shared/practice-area-badge";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import type { Firm } from "@/types";

interface FirmHeaderProps {
  firm: Firm;
}

export function FirmHeader({ firm }: FirmHeaderProps) {
  const { t } = useDictionary();

  return (
    <div className="mb-10">
      <div className="flex items-start gap-6">
        <Avatar className="h-20 w-20 rounded-xl flex-shrink-0">
          {firm.logoUrl && (
            <AvatarImage src={firm.logoUrl} alt={firm.name} />
          )}
          <AvatarFallback className="rounded-xl text-2xl">
            <Building2 className="h-8 w-8" />
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-heading sm:text-3xl">
            {firm.name}
          </h1>
          {firm.description && (
            <p className="mt-2 text-muted-foreground max-w-2xl">
              {firm.description}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            {firm.address && (
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {firm.address}
              </span>
            )}
            {firm.website && (
              <a
                href={firm.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 hover:text-foreground transition-colors"
              >
                <Globe className="h-4 w-4" />
                {t("firms.website")}
              </a>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(firm.practiceAreas as string[]).map((area) => (
              <PracticeAreaBadge key={area} area={area} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
