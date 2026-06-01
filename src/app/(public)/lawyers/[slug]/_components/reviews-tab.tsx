"use client";

import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { RatingStars } from "@/components/shared/rating-stars";
import { EmptyState } from "@/components/shared/empty-state";
import { formatRelativeTime } from "@/lib/utils/format-date";
import { useLocale } from "@/lib/i18n/use-locale";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { lawyersApi } from "@/lib/api/lawyers";
import { MessageSquare, Loader2 } from "lucide-react";
import type { Review, PaginatedResponse } from "@/types";

interface ReviewsTabProps {
  lawyerId: string;
  initialReviews: PaginatedResponse<Review>;
}

export function ReviewsTab({ lawyerId, initialReviews }: ReviewsTabProps) {
  const { locale } = useLocale();
  const { t } = useDictionary();
  const [reviews, setReviews] = useState(initialReviews.items);
  const [page, setPage] = useState(initialReviews.page);
  const [hasMore, setHasMore] = useState(
    initialReviews.page < initialReviews.pages,
  );
  const [loading, setLoading] = useState(false);

  async function loadMore() {
    setLoading(true);
    try {
      const nextPage = page + 1;
      const { data } = await lawyersApi.getReviews(lawyerId, {
        page: nextPage,
        size: 5,
      });
      setReviews((prev) => [...prev, ...data.items]);
      setPage(nextPage);
      setHasMore(nextPage < data.pages);
    } catch {
      // silent fail
    }
    setLoading(false);
  }

  if (reviews.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title={t("lawyers.noResults")}
      />
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <div key={review.id} className="flex gap-4 rounded-lg border p-4">
          <Avatar className="h-10 w-10 flex-shrink-0">
            <AvatarFallback className="text-sm">
              {(review.client?.name || "?").charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">
                {review.client?.name || "Client"}
              </span>
              <span className="text-xs text-muted-foreground">
                {formatRelativeTime(review.createdAt, locale)}
              </span>
            </div>
            <RatingStars rating={review.rating} size="sm" className="mt-1" />
            {review.comment && (
              <p className="mt-2 text-sm text-muted-foreground">
                {review.comment}
              </p>
            )}
          </div>
        </div>
      ))}

      {hasMore && (
        <div className="text-center">
          <Button
            variant="outline"
            onClick={loadMore}
            disabled={loading}
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t("common.showMore")}
          </Button>
        </div>
      )}
    </div>
  );
}
