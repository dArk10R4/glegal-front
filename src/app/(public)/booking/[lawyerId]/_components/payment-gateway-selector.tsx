"use client";

import { useState, useEffect } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { paymentsApi } from "@/lib/api/payments";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { formatCurrency } from "@/lib/utils/format-currency";
import { extractErrorMessage } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { PaymentGateway, PaymentGatewayResponse } from "@/types";

interface PaymentGatewaySelectorProps {
  bookingId: string;
  amount: number;
  lawyerId: string;
  onResult: (result: PaymentGatewayResponse) => void;
}

export function PaymentGatewaySelector({
  bookingId,
  amount,
  lawyerId,
  onResult,
}: PaymentGatewaySelectorProps) {
  const { t } = useDictionary();
  const [gateways, setGateways] = useState<PaymentGateway[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    paymentsApi
      .getGateways()
      .then(({ data }) => {
        setGateways(data);
        if (data.length === 1) setSelected(data[0].name);
      })
      .catch(() => setGateways([]))
      .finally(() => setLoading(false));
  }, []);

  async function handlePay() {
    if (!selected) return;
    setPaying(true);
    try {
      const { data } = await paymentsApi.initiate({
        bookingId,
        gatewayName: selected,
        returnUrl: `${window.location.origin}/booking/${lawyerId}/confirmation?bookingId=${bookingId}`,
        cancelUrl: `${window.location.origin}/booking/${lawyerId}/payment?bookingId=${bookingId}`,
      });
      onResult(data.gateway);
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
    setPaying(false);
  }

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-20 rounded-xl" />
        <Skeleton className="h-20 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {t("booking.chooseGateway")}
      </p>

      <div className="space-y-3">
        {gateways.map((gw) => (
          <button
            key={gw.name}
            onClick={() => setSelected(gw.name)}
            className="w-full text-left"
          >
            <Card
              className={cn(
                "transition-all cursor-pointer",
                selected === gw.name
                  ? "ring-2 ring-gold border-gold/50"
                  : "hover:border-foreground/20",
              )}
            >
              <CardContent className="flex items-center gap-3 p-4">
                <CreditCard className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium">
                  {gw.displayName || gw.name}
                </span>
              </CardContent>
            </Card>
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between pt-4">
        <span className="text-lg font-bold">
          {formatCurrency(amount)}
        </span>
        <Button
          size="lg"
          disabled={!selected || paying}
          onClick={handlePay}
        >
          {paying && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {t("booking.payNow")}
        </Button>
      </div>
    </div>
  );
}
