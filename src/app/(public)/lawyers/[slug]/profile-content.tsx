"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ProfileHeader } from "./_components/profile-header";
import { AboutTab } from "./_components/about-tab";
import { ServicesTab } from "./_components/services-tab";
import { ReviewsTab } from "./_components/reviews-tab";
import { AvailabilityTab } from "./_components/availability-tab";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import type { Lawyer, Service, Review, PaginatedResponse } from "@/types";

interface LawyerProfileContentProps {
  lawyer: Lawyer;
  services: Service[];
  initialReviews: PaginatedResponse<Review>;
}

export function LawyerProfileContent({
  lawyer,
  services,
  initialReviews,
}: LawyerProfileContentProps) {
  const { t } = useDictionary();

  return (
    <div className="space-y-8">
      <ProfileHeader lawyer={lawyer} />

      <Tabs defaultValue="about">
        <TabsList>
          <TabsTrigger value="about">{t("lawyers.about")}</TabsTrigger>
          <TabsTrigger value="services">
            {t("lawyers.services")} ({services.filter((s) => s.isActive).length})
          </TabsTrigger>
          <TabsTrigger value="reviews">
            {t("lawyers.reviews")} ({initialReviews.total})
          </TabsTrigger>
          <TabsTrigger value="availability">
            {t("lawyers.availability")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="about" className="mt-6">
          <AboutTab lawyer={lawyer} />
        </TabsContent>

        <TabsContent value="services" className="mt-6">
          <ServicesTab services={services} lawyer={lawyer} />
        </TabsContent>

        <TabsContent value="reviews" className="mt-6">
          <ReviewsTab lawyerId={lawyer.id} initialReviews={initialReviews} />
        </TabsContent>

        <TabsContent value="availability" className="mt-6">
          <AvailabilityTab lawyerId={lawyer.id} services={services} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
