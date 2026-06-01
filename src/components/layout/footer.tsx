"use client";

import Link from "next/link";
import { Scale } from "lucide-react";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { Separator } from "@/components/ui/separator";

export function Footer() {
  const { t } = useDictionary();

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold">
                <Scale className="h-4 w-4 text-gold-foreground" />
              </div>
              <span className="text-lg font-bold">GLegal</span>
            </Link>
            <p className="text-sm text-primary-foreground/70">
              {t("footer.description")}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold">{t("footer.services")}</h3>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              <li>
                <Link href="/lawyers" className="hover:text-primary-foreground transition-colors">
                  {t("footer.findLawyer")}
                </Link>
              </li>
              <li>
                <Link href="/lawyers" className="hover:text-primary-foreground transition-colors">
                  {t("footer.onlineConsultation")}
                </Link>
              </li>
              <li>
                <Link href="/lawyers" className="hover:text-primary-foreground transition-colors">
                  {t("footer.practiceAreas")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold">{t("footer.legal")}</h3>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              <li>
                <Link href="/terms" className="hover:text-primary-foreground transition-colors">
                  {t("footer.terms")}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-primary-foreground transition-colors">
                  {t("footer.privacy")}
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="hover:text-primary-foreground transition-colors">
                  {t("footer.cookiePolicy")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold">{t("footer.contact")}</h3>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              <li>{t("footer.email")}</li>
              <li>{t("footer.phone")}</li>
            </ul>
          </div>
        </div>

        <Separator className="my-8 bg-primary-foreground/20" />

        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-primary-foreground/60" suppressHydrationWarning>
            &copy; {new Date().getFullYear()} GLegal. {t("footer.rights")}
          </p>
          <div className="flex gap-4 text-sm text-primary-foreground/60">
            <Link href="/about" className="hover:text-primary-foreground transition-colors">
              {t("footer.about")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
