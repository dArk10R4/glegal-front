"use client";

import { GraduationCap, Globe, MapPin } from "lucide-react";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import type { Lawyer } from "@/types";

interface AboutTabProps {
  lawyer: Lawyer;
}

export function AboutTab({ lawyer }: AboutTabProps) {
  const { t } = useDictionary();

  return (
    <div className="space-y-8">
      {lawyer.bio && (
        <div>
          <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
            {lawyer.bio}
          </p>
        </div>
      )}

      {(lawyer.education as { institution: string; degree: string; year: number }[])
        ?.length > 0 && (
        <div>
          <h3 className="mb-3 flex items-center gap-2 font-semibold">
            <GraduationCap className="h-5 w-5" />
            {t("lawyers.education")}
          </h3>
          <ul className="space-y-2">
            {(
              lawyer.education as {
                institution: string;
                degree: string;
                year: number;
              }[]
            ).map((edu, i) => (
              <li key={i} className="text-sm">
                <span className="font-medium">{edu.degree}</span>
                <span className="text-muted-foreground">
                  {" "}
                  — {edu.institution} ({edu.year})
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {(lawyer.languages as string[])?.length > 0 && (
        <div>
          <h3 className="mb-3 flex items-center gap-2 font-semibold">
            <Globe className="h-5 w-5" />
            {t("lawyers.languages")}
          </h3>
          <div className="flex flex-wrap gap-2">
            {(lawyer.languages as string[]).map((lang) => (
              <span
                key={lang}
                className="rounded-full bg-muted px-3 py-1 text-sm"
              >
                {lang}
              </span>
            ))}
          </div>
        </div>
      )}

      {lawyer.officeAddress && (
        <div>
          <h3 className="mb-3 flex items-center gap-2 font-semibold">
            <MapPin className="h-5 w-5" />
            {t("lawyers.officeAddress")}
          </h3>
          <p className="text-sm text-muted-foreground">
            {lawyer.officeAddress}
          </p>
        </div>
      )}
    </div>
  );
}
