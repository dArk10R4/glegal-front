"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", key: "nav.home" },
  { href: "/lawyers", key: "nav.lawyers" },
  { href: "/about", key: "nav.about" },
  { href: "/blog", key: "nav.blog" },
] as const;

export function NavLinks({
  orientation = "horizontal",
  onNavigate,
}: {
  orientation?: "horizontal" | "vertical";
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { t } = useDictionary();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav
      className={cn(
        "flex gap-1",
        orientation === "vertical" ? "flex-col" : "items-center",
      )}
    >
      {links.map(({ href, key }) => (
        <Link
          key={href}
          href={href}
          onClick={onNavigate}
          className={cn(
            "px-3 py-2 text-sm rounded-lg transition-colors",
            orientation === "vertical" && "text-base py-3",
            isActive(href)
              ? "text-foreground font-medium bg-accent"
              : "text-muted-foreground hover:text-foreground hover:bg-accent/50",
          )}
        >
          {t(key)}
        </Link>
      ))}
    </nav>
  );
}
