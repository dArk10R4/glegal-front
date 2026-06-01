"use client";

import Link from "next/link";
import { BadgeCheck, MapPin, Clock, Building2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { RatingStars } from "@/components/shared/rating-stars";
import { PracticeAreaBadge } from "@/components/shared/practice-area-badge";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import type { Lawyer } from "@/types";

interface ProfileHeaderProps {
  lawyer: Lawyer;
}

export function ProfileHeader({ lawyer }: ProfileHeaderProps) {
  const { t } = useDictionary();
  const user = lawyer.user;

  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
      <Avatar className="h-24 w-24 flex-shrink-0">
        {user?.avatarUrl && (
          <AvatarImage src={user.avatarUrl} alt={user?.name} />
        )}
        <AvatarFallback className="text-2xl font-bold">
          {user?.name?.charAt(0)?.toUpperCase() || "?"}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight font-heading sm:text-3xl">
            {user?.name}
          </h1>
          {lawyer.isVerified && (
            <BadgeCheck className="h-6 w-6 text-gold flex-shrink-0" />
          )}
        </div>

        <RatingStars
          rating={Number(lawyer.ratingAvg)}
          count={lawyer.reviewCount}
          showCount
          size="md"
          className="mt-1"
        />

        <div className="mt-3 flex flex-wrap gap-1.5">
          {(lawyer.practiceAreas as string[]).map((area) => (
            <PracticeAreaBadge key={area} area={area} />
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          {lawyer.experienceYears > 0 && (
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {lawyer.experienceYears} {t("lawyers.yearsExp")}
            </span>
          )}
          {lawyer.officeAddress && (
            <span className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              {lawyer.officeAddress}
            </span>
          )}
          {lawyer.firm && (
            <Link
              href={`/firms/${lawyer.firm.slug}`}
              className="flex items-center gap-1 hover:text-foreground transition-colors"
            >
              <Building2 className="h-4 w-4" />
              {t("lawyers.firmMember")} {lawyer.firm.name}
            </Link>
          )}
        </div>
      </div>

      <Button
        size="lg"
        className="flex-shrink-0"
        render={<Link href={`/booking/${lawyer.id}/service`} />}
      >
        {t("lawyers.bookNow")}
      </Button>
    </div>
  );
}
