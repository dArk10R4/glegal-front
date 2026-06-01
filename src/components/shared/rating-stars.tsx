"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  rating: number;
  count?: number;
  showCount?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = { sm: "h-3 w-3", md: "h-4 w-4", lg: "h-5 w-5" };

export function RatingStars({
  rating,
  count,
  showCount = false,
  size = "md",
  className,
}: RatingStarsProps) {
  const stars = Array.from({ length: 5 }, (_, i) => {
    const filled = i < Math.floor(rating);
    const half = !filled && i < rating;
    return { filled, half };
  });

  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      {stars.map((star, i) => (
        <Star
          key={i}
          className={cn(
            sizeMap[size],
            star.filled
              ? "fill-gold text-gold"
              : star.half
                ? "fill-gold/50 text-gold"
                : "fill-muted text-muted",
          )}
        />
      ))}
      {showCount && count !== undefined && (
        <span className="ml-1 text-sm text-muted-foreground">({count})</span>
      )}
    </div>
  );
}
