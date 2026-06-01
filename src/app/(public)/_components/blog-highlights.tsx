"use client";

import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/shared/section-header";
import { HoverLift } from "@/components/motion/hover-lift";
import { FadeIn } from "@/components/motion/fade-in";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { formatDate } from "@/lib/utils/format-date";
import { useLocale } from "@/lib/i18n/use-locale";
import { EmptyState } from "@/components/shared/empty-state";
import { FileText } from "lucide-react";
import type { BlogPost } from "@/types";

interface BlogHighlightsProps {
  posts: BlogPost[];
}

export function BlogHighlightsSection({ posts }: BlogHighlightsProps) {
  const { t } = useDictionary();
  const { locale } = useLocale();

  if (posts.length === 0) {
    return (
      <section className="bg-muted/50 py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeader title={t("homepage.latestArticles")} />
          <EmptyState
            icon={FileText}
            title={t("common.noResults")}
          />
        </div>
      </section>
    );
  }

  return (
    <section className="bg-muted/50 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeader title={t("homepage.latestArticles")} />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <FadeIn key={post.id} delay={i * 0.1}>
              <HoverLift>
                <Link href={`/blog/${post.slug}`}>
                  <Card className="h-full overflow-hidden">
                    {post.thumbnailUrl && (
                      <div className="aspect-video bg-muted overflow-hidden">
                        <img
                          src={post.thumbnailUrl}
                          alt={post.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <CardContent className="p-5">
                      <Badge variant="secondary" className="mb-3">
                        {post.category}
                      </Badge>
                      <h3 className="mb-2 font-semibold line-clamp-2">
                        {post.title}
                      </h3>
                      {post.excerpt && (
                        <p className="mb-3 text-sm text-muted-foreground line-clamp-2">
                          {post.excerpt}
                        </p>
                      )}
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {formatDate(
                          post.publishedAt || post.createdAt,
                          "dd MMM yyyy",
                          locale,
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </HoverLift>
            </FadeIn>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Button variant="outline" render={<Link href="/blog" />}>
            {t("homepage.viewAll")}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
