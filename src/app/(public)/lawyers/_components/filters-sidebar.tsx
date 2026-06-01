"use client";

import { useQueryStates } from "nuqs";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { RotateCcw } from "lucide-react";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { useLocale } from "@/lib/i18n/use-locale";
import { lawyerFilterParsers } from "../search-params";
import { PRACTICE_AREAS, PRACTICE_AREA_LABELS, LANGUAGES_OPTIONS } from "@/lib/utils/constants";

export function FiltersSidebar() {
  const { t } = useDictionary();
  const { locale } = useLocale();
  const [filters, setFilters] = useQueryStates(lawyerFilterParsers, {
    shallow: false,
  });

  const handleReset = () => {
    setFilters({
      q: null,
      area: null,
      lang: null,
      location: null,
      minPrice: null,
      maxPrice: null,
      minRating: null,
      experienceMin: null,
      experienceMax: null,
      sortBy: "rating",
      page: 1,
    });
  };

  return (
    <aside className="hidden lg:block w-64 flex-shrink-0 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">{t("lawyers.filters")}</h3>
        <Button variant="ghost" size="sm" onClick={handleReset}>
          <RotateCcw className="mr-1 h-3 w-3" />
          {t("lawyers.resetFilters")}
        </Button>
      </div>

      <div className="space-y-4">
        <div>
          <Label className="text-sm font-medium">{t("lawyers.practiceArea")}</Label>
          <div className="mt-2 space-y-2">
            {PRACTICE_AREAS.slice(0, 8).map((area) => (
              <label key={area} className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox
                  checked={filters.area === area}
                  onCheckedChange={(checked) =>
                    setFilters({ area: checked ? area : null, page: 1 })
                  }
                  aria-label={PRACTICE_AREA_LABELS[area]?.[locale] || area}
                />
                {PRACTICE_AREA_LABELS[area]?.[locale] || area}
              </label>
            ))}
          </div>
        </div>

        <Separator />

        <div>
          <Label className="text-sm font-medium">{t("lawyers.language")}</Label>
          <div className="mt-2 space-y-2">
            {LANGUAGES_OPTIONS.map((lang) => (
              <label key={lang.value} className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox
                  checked={filters.lang === lang.value.toUpperCase()}
                  onCheckedChange={(checked) =>
                    setFilters({
                      lang: checked ? lang.value.toUpperCase() : null,
                      page: 1,
                    })
                  }
                  aria-label={lang.label}
                />
                {lang.label}
              </label>
            ))}
          </div>
        </div>

        <Separator />

        <div>
          <Label className="text-sm font-medium">{t("lawyers.priceRange")}</Label>
          <div className="mt-2 flex gap-2">
            <Input
              type="number"
              placeholder={t("lawyers.minPrice")}
              aria-label={t("lawyers.minPrice")}
              value={filters.minPrice ?? ""}
              onChange={(e) =>
                setFilters({
                  minPrice: e.target.value ? Number(e.target.value) : null,
                  page: 1,
                })
              }
              className="w-full"
            />
            <Input
              type="number"
              placeholder={t("lawyers.maxPrice")}
              aria-label={t("lawyers.maxPrice")}
              value={filters.maxPrice ?? ""}
              onChange={(e) =>
                setFilters({
                  maxPrice: e.target.value ? Number(e.target.value) : null,
                  page: 1,
                })
              }
              className="w-full"
            />
          </div>
        </div>

        <Separator />

        <div>
          <Label className="text-sm font-medium">{t("lawyers.experience")}</Label>
          <div className="mt-2 flex gap-2">
            <Input
              type="number"
              placeholder={t("lawyers.minExperience")}
              aria-label={t("lawyers.minExperience")}
              value={filters.experienceMin ?? ""}
              onChange={(e) =>
                setFilters({
                  experienceMin: e.target.value ? Number(e.target.value) : null,
                  page: 1,
                })
              }
              className="w-full"
            />
            <Input
              type="number"
              placeholder={t("lawyers.maxExperience")}
              aria-label={t("lawyers.maxExperience")}
              value={filters.experienceMax ?? ""}
              onChange={(e) =>
                setFilters({
                  experienceMax: e.target.value ? Number(e.target.value) : null,
                  page: 1,
                })
              }
              className="w-full"
            />
          </div>
        </div>
      </div>
    </aside>
  );
}
