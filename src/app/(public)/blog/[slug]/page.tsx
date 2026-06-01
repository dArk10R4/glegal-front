import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo/metadata";
import { JsonLd } from "@/components/seo/json-ld";
import {
  createArticleSchema,
  createBreadcrumbSchema,
} from "@/lib/seo/structured-data";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PostContent } from "./_components/post-content";
import { RelatedPosts } from "./_components/related-posts";
import type { BlogPost } from "@/types";

const API_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/v1`;

async function fetchPost(slug: string): Promise<BlogPost | null> {
  try {
    const res = await fetch(`${API_URL}/blog/${slug}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data ?? json;
  } catch {
    return null;
  }
}

async function fetchLatestPosts(): Promise<BlogPost[]> {
  try {
    const res = await fetch(`${API_URL}/blog/latest?count=3`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data ?? json ?? [];
  } catch {
    return [];
  }
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchPost(slug);
  if (!post) return { title: "Post Not Found" };

  return createMetadata({
    title: post.title,
    description: post.excerpt || post.title,
    path: `/blog/${slug}`,
    type: "article",
    image: post.thumbnailUrl || undefined,
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const [post, latestPosts] = await Promise.all([
    fetchPost(slug),
    fetchLatestPosts(),
  ]);

  if (!post) notFound();

  const relatedPosts = latestPosts.filter((p) => p.slug !== slug).slice(0, 3);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs
        items={[
          { label: "Bloq", href: "/blog" },
          { label: post.title },
        ]}
        className="mb-6"
      />

      <PostContent post={post} />

      {relatedPosts.length > 0 && <RelatedPosts posts={relatedPosts} />}

      <JsonLd data={createArticleSchema(post)} />
      <JsonLd
        data={createBreadcrumbSchema([
          { name: "Ana Səhifə", url: "/" },
          { name: "Bloq", url: "/blog" },
          { name: post.title, url: `/blog/${slug}` },
        ])}
      />
    </div>
  );
}
