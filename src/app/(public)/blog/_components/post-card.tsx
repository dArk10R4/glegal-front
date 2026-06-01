"use client";

import Link from "next/link";
import { Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HoverLift } from "@/components/motion/hover-lift";
import { formatDate } from "@/lib/utils/format-date";
import { useLocale } from "@/lib/i18n/use-locale";
import type { BlogPost } from "@/types";

interface PostCardProps {
  post: BlogPost;
}

export function PostCard({ post }: PostCardProps) {
  const { locale } = useLocale();

  return (
    <HoverLift>
      <Link href={`/blog/${post.slug}`}>
        <Card className="h-full overflow-hidden">
          {post.thumbnailUrl && (
            <div className="aspect-video bg-muted overflow-hidden">
              <img
                src={post.thumbnailUrl}
                alt={post.title}
                className="h-full w-full object-cover transition-transform hover:scale-105"
              />
            </div>
          )}
          <CardContent className="p-5">
            <Badge variant="secondary" className="mb-3">
              {post.category}
            </Badge>
            <h3 className="mb-2 font-semibold line-clamp-2">{post.title}</h3>
            {post.excerpt && (
              <p className="mb-3 text-sm text-muted-foreground line-clamp-3">
                {post.excerpt}
              </p>
            )}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{post.authorName}</span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(
                  post.publishedAt || post.createdAt,
                  "dd MMM yyyy",
                  locale,
                )}
              </span>
            </div>
          </CardContent>
        </Card>
      </Link>
    </HoverLift>
  );
}
