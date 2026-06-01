"use client";

import { Suspense, useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { Star as StarIcon, MessageSquare, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { RatingStars } from "@/components/shared/rating-stars";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionHeader } from "@/components/shared/section-header";

import { reviewsApi } from "@/lib/api/reviews";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { useLocale } from "@/lib/i18n/use-locale";
import { formatRelativeTime } from "@/lib/utils/format-date";
import { extractErrorMessage, cn } from "@/lib/utils";
import type { Review } from "@/types";

function StarRatingInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(star)}
          className="p-0.5"
        >
          <StarIcon
            className={cn(
              "h-8 w-8 transition-colors",
              (hover || value) >= star
                ? "fill-gold text-gold"
                : "fill-muted text-muted",
            )}
          />
        </button>
      ))}
    </div>
  );
}

export default function ReviewsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <ReviewsContent />
    </Suspense>
  );
}

function ReviewsContent() {
  const { t } = useDictionary();
  const { locale } = useLocale();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const bookingIdFromUrl = searchParams.get("bookingId");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogBookingId, setDialogBookingId] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (bookingIdFromUrl) {
      setDialogBookingId(bookingIdFromUrl);
      setDialogOpen(true);
    }
  }, [bookingIdFromUrl]);

  const { data, isLoading } = useQuery({
    queryKey: ["reviews"],
    queryFn: () => reviewsApi.getClientReviews(),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      reviewsApi.create({ bookingId: dialogBookingId, rating, comment: comment || undefined }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      setDialogOpen(false);
      setRating(0);
      setComment("");
      toast.success(t("common.confirm"));
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  });

  const rawReviews = data?.data as unknown;
  const reviews: Review[] = Array.isArray(rawReviews) ? rawReviews : ((rawReviews as Record<string, unknown>)?.items as Review[]) ?? [];

  return (
    <div className="space-y-6">
      <SectionHeader as="h1" title={t("dashboard.reviews")} centered={false} />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState icon={MessageSquare} title={t("common.noResults")} />
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <Card key={review.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <RatingStars rating={review.rating} size="sm" />
                    {review.comment && (
                      <p className="mt-2 text-sm text-muted-foreground">
                        {review.comment}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-muted-foreground">
                      {formatRelativeTime(review.createdAt, locale)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("dashboard.reviews")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex justify-center">
              <StarRatingInput value={rating} onChange={setRating} />
            </div>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t("booking.notes")}
              rows={4}
              maxLength={2000}
            />
            <Button
              className="w-full"
              disabled={rating === 0 || createMutation.isPending}
              onClick={() => createMutation.mutate()}
            >
              {createMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {t("common.confirm")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
