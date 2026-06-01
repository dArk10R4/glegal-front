"use client";

import { SectionHeader } from "@/components/shared/section-header";
import { PostCard } from "../../_components/post-card";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import type { BlogPost } from "@/types";

interface RelatedPostsProps {
  posts: BlogPost[];
}

export function RelatedPosts({ posts }: RelatedPostsProps) {
  const { t } = useDictionary();

  return (
    <section className="mt-16">
      <SectionHeader
        title={t("blog.relatedPosts")}
        centered={false}
        className="mb-6"
      />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </section>
  );
}
