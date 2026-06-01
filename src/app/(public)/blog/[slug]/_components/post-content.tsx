"use client";

import { Calendar, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatDate } from "@/lib/utils/format-date";
import { useLocale } from "@/lib/i18n/use-locale";
import type { BlogPost } from "@/types";

interface PostContentProps {
  post: BlogPost;
}

export function PostContent({ post }: PostContentProps) {
  const { locale } = useLocale();

  return (
    <article>
      {post.thumbnailUrl && (
        <div className="mb-8 aspect-video overflow-hidden rounded-xl">
          <img
            src={post.thumbnailUrl}
            alt={post.title}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Badge variant="secondary">{post.category}</Badge>
        {(post.tags as string[]).map((tag) => (
          <Badge key={tag} variant="outline">
            {tag}
          </Badge>
        ))}
      </div>

      <h1 className="mb-4 text-3xl font-bold tracking-tight font-heading sm:text-4xl">
        {post.title}
      </h1>

      <div className="mb-8 flex items-center gap-4 text-sm text-muted-foreground">
        <span className="flex items-center gap-1">
          <User className="h-4 w-4" />
          {post.authorName}
        </span>
        <span className="flex items-center gap-1">
          <Calendar className="h-4 w-4" />
          {formatDate(
            post.publishedAt || post.createdAt,
            "dd MMMM yyyy",
            locale,
          )}
        </span>
      </div>

      <Separator className="mb-8" />

      <div
        className="prose prose-neutral dark:prose-invert max-w-none prose-headings:font-heading prose-a:text-primary"
        dangerouslySetInnerHTML={{ __html: post.body }}
      />
    </article>
  );
}
