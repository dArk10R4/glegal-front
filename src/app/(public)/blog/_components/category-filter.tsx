"use client";

import { useQueryState, parseAsString } from "nuqs";
import { Badge } from "@/components/ui/badge";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { cn } from "@/lib/utils";

const categories = [
  "Legal Tips",
  "Business Law",
  "Family Law",
  "News",
  "Platform Updates",
];

export function CategoryFilter() {
  const { t } = useDictionary();
  const [category, setCategory] = useQueryState(
    "category",
    parseAsString.withDefault("").withOptions({ shallow: false }),
  );

  return (
    <div className="flex flex-wrap gap-2">
      <button onClick={() => setCategory(null)}>
        <Badge
          variant={!category ? "default" : "outline"}
          className={cn("cursor-pointer", !category && "bg-gold text-gold-foreground")}
        >
          {t("common.all")}
        </Badge>
      </button>
      {categories.map((cat) => (
        <button key={cat} onClick={() => setCategory(cat)}>
          <Badge
            variant={category === cat ? "default" : "outline"}
            className={cn(
              "cursor-pointer",
              category === cat && "bg-gold text-gold-foreground",
            )}
          >
            {cat}
          </Badge>
        </button>
      ))}
    </div>
  );
}
