"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ServiceCard } from "../_components/service-card";
import { useBookingStore } from "@/stores/booking-store";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { SectionHeader } from "@/components/shared/section-header";
import type { Service, Lawyer } from "@/types";

const API_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/v1`;

export default function ServiceSelectionPage({
  params,
}: {
  params: Promise<{ lawyerId: string }>;
}) {
  const { lawyerId } = use(params);
  const router = useRouter();
  const { t } = useDictionary();
  const bookingStore = useBookingStore();

  const [lawyer, setLawyer] = useState<Lawyer | null>(bookingStore.lawyer);
  const [services, setServices] = useState<Service[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(
    bookingStore.service?.id || null,
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [lawyerRes, servicesRes] = await Promise.all([
          fetch(`${API_URL}/lawyers/${lawyerId}`),
          fetch(`${API_URL}/lawyers/${lawyerId}/services`),
        ]);
        if (lawyerRes.ok) {
          const lj = await lawyerRes.json();
          setLawyer(lj.data ?? lj);
        }
        if (servicesRes.ok) {
          const sj = await servicesRes.json();
          setServices((sj.data ?? sj).filter((s: Service) => s.isActive));
        }
      } catch {
        // silent
      }
      setLoading(false);
    }
    load();
  }, [lawyerId]);

  function handleContinue() {
    const service = services.find((s) => s.id === selectedId);
    if (!service || !lawyer) return;
    bookingStore.setLawyer(lawyer);
    bookingStore.setService(service);
    router.push(`/booking/${lawyerId}/schedule`);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title={t("booking.selectService")}
        subtitle={lawyer?.user?.name}
        centered={false}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {services.map((service) => (
          <ServiceCard
            key={service.id}
            service={service}
            selected={selectedId === service.id}
            onSelect={() => setSelectedId(service.id)}
          />
        ))}
      </div>

      <div className="flex justify-end pt-4">
        <Button
          size="lg"
          disabled={!selectedId}
          onClick={handleContinue}
        >
          {t("common.next")}
        </Button>
      </div>
    </div>
  );
}
