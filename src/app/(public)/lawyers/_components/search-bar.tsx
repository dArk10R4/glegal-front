"use client";

import { useState, useEffect } from "react";
import { useQueryState, parseAsString } from "nuqs";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useDictionary } from "@/lib/i18n/use-dictionary";

export function SearchBar() {
  const { t } = useDictionary();
  const [q, setQ] = useQueryState(
    "q",
    parseAsString.withDefault("").withOptions({ shallow: false }),
  );
  const [input, setInput] = useState(q);
  const debouncedInput = useDebounce(input, 300);

  useEffect(() => {
    if (debouncedInput !== q) {
      setQ(debouncedInput || null);
    }
  }, [debouncedInput, q, setQ]);

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={t("lawyers.search")}
        aria-label={t("lawyers.search")}
        className="pl-9"
      />
    </div>
  );
}
