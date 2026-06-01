"use client";

import { ShieldCheck, Lock, Clock, Star } from "lucide-react";
import { useDictionary } from "@/lib/i18n/use-dictionary";

const trustItems = [
  { icon: ShieldCheck, key: "homepage.trustVerified" },
  { icon: Lock, key: "homepage.trustSecure" },
  { icon: Clock, key: "homepage.trustFast" },
  { icon: Star, key: "homepage.trustRating" },
];

export function TrustBar() {
  const { t } = useDictionary();

  return (
    <section className="border-b bg-muted/30 py-4">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
          {trustItems.map((item) => (
            <div key={item.key} className="flex items-center gap-2 text-sm text-muted-foreground">
              <item.icon className="h-4 w-4 text-gold" />
              <span className="font-medium">{t(item.key)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
