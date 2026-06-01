"use client";

import { useQueryState, parseAsStringLiteral } from "nuqs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDictionary } from "@/lib/i18n/use-dictionary";

const sortOptions = [
  "rating",
  "price_asc",
  "price_desc",
  "experience",
  "newest",
] as const;

const sortKeys: Record<string, string> = {
  rating: "lawyers.sortRating",
  price_asc: "lawyers.sortPriceAsc",
  price_desc: "lawyers.sortPriceDesc",
  experience: "lawyers.sortExperience",
  newest: "lawyers.sortNewest",
};

export function SortSelect() {
  const { t } = useDictionary();
  const [sortBy, setSortBy] = useQueryState(
    "sortBy",
    parseAsStringLiteral(sortOptions)
      .withDefault("rating")
      .withOptions({ shallow: false }),
  );

  return (
    <Select value={sortBy} onValueChange={(val) => { if (val) setSortBy(val as typeof sortBy); }} aria-label={t("lawyers.sortBy")}>
      <SelectTrigger className="w-[200px]">
        <SelectValue placeholder={t("lawyers.sortBy")} />
      </SelectTrigger>
      <SelectContent>
        {sortOptions.map((option) => (
          <SelectItem key={option} value={option}>
            {t(sortKeys[option])}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
