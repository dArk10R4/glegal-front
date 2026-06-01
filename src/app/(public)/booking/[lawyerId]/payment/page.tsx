"use client";

import { Suspense, useEffect, useState, use, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, QrCode, FileText } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";

import { CountdownTimer } from "../_components/countdown-timer";
import { PaymentGatewaySelector } from "../_components/payment-gateway-selector";
import { BookingSummaryCard } from "../_components/booking-summary-card";
import { useBookingStore } from "@/stores/booking-store";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { SectionHeader } from "@/components/shared/section-header";
import type { PaymentGatewayResponse } from "@/types";

export default function PaymentPage({
  params,
}: {
  params: Promise<{ lawyerId: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-96 rounded-xl" />}>
      <PaymentContent params={params} />
    </Suspense>
  );
}

function PaymentContent({
  params,
}: {
  params: Promise<{ lawyerId: string }>;
}) {
  const { lawyerId } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useDictionary();
  const store = useBookingStore();

  const bookingId = searchParams.get("bookingId") || store.bookingId;
  const [gatewayResult, setGatewayResult] = useState<PaymentGatewayResponse | null>(null);

  useEffect(() => {
    if (!bookingId) {
      router.replace(`/booking/${lawyerId}/service`);
    }
  }, [bookingId, lawyerId, router]);

  const handleExpired = useCallback(() => {
    toast.error(t("booking.slotExpired"));
    router.push(`/booking/${lawyerId}/schedule`);
  }, [lawyerId, router, t]);

  if (!bookingId) return null;

  const expiresAt = store.bookingCreatedAt
    ? new Date(new Date(store.bookingCreatedAt).getTime() + 10 * 60 * 1000)
    : new Date(Date.now() + 10 * 60 * 1000);

  function handleResult(result: PaymentGatewayResponse) {
    if (result.type === "redirect" && result.url) {
      window.location.href = result.url;
      return;
    }
    setGatewayResult(result);
  }

  return (
    <div className="space-y-6">
      <SectionHeader title={t("booking.payment")} centered={false} />

      <div className="flex justify-end">
        <CountdownTimer expiresAt={expiresAt} onExpired={handleExpired} />
      </div>

      <BookingSummaryCard />

      {!gatewayResult ? (
        <PaymentGatewaySelector
          bookingId={bookingId}
          amount={Number(store.service?.priceAzn || 0)}
          lawyerId={lawyerId}
          onResult={handleResult}
        />
      ) : gatewayResult.type === "qr" ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="h-5 w-5" />
              {t("booking.scanQr")}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            {gatewayResult.qrData && (
              <div className="rounded-lg border p-4 bg-white">
                <img
                  src={`data:image/png;base64,${gatewayResult.qrData}`}
                  alt="QR Code"
                  className="h-48 w-48"
                />
              </div>
            )}
            {gatewayResult.deepLink && (
              <Button
                variant="outline"
                render={<a href={gatewayResult.deepLink} />}
              >
                {t("booking.openInApp")}
              </Button>
            )}
          </CardContent>
        </Card>
      ) : gatewayResult.type === "manual" ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {t("booking.manualPayment")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {gatewayResult.instructions && (
              <p className="text-sm text-muted-foreground whitespace-pre-line">
                {gatewayResult.instructions}
              </p>
            )}
            {gatewayResult.reference && (
              <Alert>
                <AlertDescription>
                  <span className="font-medium">{t("booking.paymentReference")}:</span>{" "}
                  <code className="rounded bg-muted px-2 py-0.5 font-mono">
                    {gatewayResult.reference}
                  </code>
                </AlertDescription>
              </Alert>
            )}
            <Button
              className="w-full"
              onClick={() =>
                router.push(
                  `/booking/${lawyerId}/confirmation?bookingId=${bookingId}`,
                )
              }
            >
              {t("booking.continueBooking")}
            </Button>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
