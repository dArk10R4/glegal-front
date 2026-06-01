"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import { getDictionary } from "./dictionaries";
import { useLocale } from "./use-locale";
import { defaultLocale, type Locale } from "./config";
import azDict from "@/../public/locales/az/common.json";

type Dict = Record<string, unknown>;

const fallbackDict = azDict as Dict;
const cache = new Map<Locale, Dict>();
cache.set(defaultLocale, fallbackDict);

function resolve(obj: unknown, path: string): string {
  const keys = path.split(".");
  let current: unknown = obj;
  for (const key of keys) {
    if (current && typeof current === "object") {
      current = (current as Record<string, unknown>)[key];
    } else {
      return path;
    }
  }
  return typeof current === "string" ? current : path;
}

const noop = () => () => {};

function getServerSnapshot() {
  return fallbackDict;
}

export function useDictionary() {
  const { locale } = useLocale();

  const stableInit = useSyncExternalStore(
    noop,
    () => cache.get(locale) ?? fallbackDict,
    getServerSnapshot,
  );

  const [dict, setDict] = useState<Dict>(stableInit);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (cache.has(locale)) {
      setDict(cache.get(locale)!);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    getDictionary(locale).then((d) => {
      cache.set(locale, d);
      setDict(d);
      setIsLoading(false);
    });
  }, [locale]);

  function t(path: string): string {
    return resolve(dict, path);
  }

  return { dict, t, isLoading };
}
