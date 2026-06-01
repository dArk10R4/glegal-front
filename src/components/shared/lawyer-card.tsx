"use client";

import Link from "next/link";
import { BadgeCheck, MapPin, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { RatingStars } from "./rating-stars";
import { PracticeAreaBadge } from "./practice-area-badge";
import { HoverLift } from "@/components/motion/hover-lift";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { formatCurrency } from "@/lib/utils/format-currency";
import type { Lawyer } from "@/types";

interface LawyerCardProps {
  lawyer: Lawyer;
}

export function LawyerCard({ lawyer }: LawyerCardProps) {
  const { t } = useDictionary();
  const user = lawyer.user;
  const activeServices = (lawyer.services || []).filter((s) => s.isActive);
  const startingPrice = activeServices.length > 0
    ? activeServices.reduce(
        (min, s) => (Number(s.priceAzn) < min ? Number(s.priceAzn) : min),
        Infinity,
      )
    : Infinity;

  return (
    <HoverLift>
      <Card className="h-full overflow-hidden" suppressHydrationWarning>
        <CardContent className="p-5" suppressHydrationWarning>
          <div className="flex items-start gap-4">
            <Avatar className="h-14 w-14 flex-shrink-0">
              {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user?.name} />}
              <AvatarFallback className="text-lg font-semibold">
                {user?.name?.charAt(0)?.toUpperCase() || "?"}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-semibold truncate">{user?.name}</h3>
                {lawyer.isVerified && (
                  <BadgeCheck className="h-4 w-4 flex-shrink-0 text-gold" />
                )}
              </div>
              <RatingStars
                rating={Number(lawyer.ratingAvg)}
                count={lawyer.reviewCount}
                showCount
                size="sm"
                className="mt-0.5"
              />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1">
            {(lawyer.practiceAreas as string[]).slice(0, 3).map((area) => (
              <PracticeAreaBadge key={area} area={area} size="sm" />
            ))}
          </div>

          <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
            {lawyer.experienceYears > 0 && (
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {lawyer.experienceYears} {t("lawyers.yearsExp")}
              </span>
            )}
            {lawyer.officeAddress && (
              <span className="flex items-center gap-1 truncate">
                <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                <span className="truncate">{lawyer.officeAddress}</span>
              </span>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between">
            {startingPrice !== Infinity && (
              <p className="text-sm" suppressHydrationWarning>
                <span className="text-lg font-bold" suppressHydrationWarning>
                  {formatCurrency(startingPrice)}
                </span>
                <span className="text-muted-foreground">
                  {" "}
                  {t("lawyers.perSession")}
                </span>
              </p>
            )}
            <Button
              size="sm"
              render={<Link href={`/lawyers/${lawyer.slug}`} />}
            >
              {t("lawyers.bookNow")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </HoverLift>
  );
}
