"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CreditCard } from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionHeader } from "@/components/shared/section-header";

import { paymentsApi } from "@/lib/api/payments";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { useLocale } from "@/lib/i18n/use-locale";
import { formatDate } from "@/lib/utils/format-date";
import { formatCurrency } from "@/lib/utils/format-currency";
import type { Payment } from "@/types";

export default function PaymentsPage() {
  const { t } = useDictionary();
  const { locale } = useLocale();
  const [page, setPage] = useState(1);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["payments", page],
    queryFn: () => paymentsApi.getClientPayments({ page, limit: 20 }),
  });

  const payments: Payment[] = data?.data?.items ?? [];
  const totalPages = data?.data?.pages ?? 0;

  return (
    <div className="space-y-6">
      <SectionHeader as="h1" title={t("dashboard.payments")} centered={false} />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 rounded-lg" />
          ))}
        </div>
      ) : payments.length === 0 ? (
        <EmptyState icon={CreditCard} title={t("common.noResults")} />
      ) : (
        <>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Gateway</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow
                    key={payment.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedPayment(payment)}
                  >
                    <TableCell className="text-sm">
                      {formatDate(payment.createdAt, "dd MMM yyyy", locale)}
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(Number(payment.amountAzn))}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {payment.gatewayName}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={payment.status} type="payment" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      <Dialog open={!!selectedPayment} onOpenChange={(open) => { if (!open) setSelectedPayment(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Payment Details</DialogTitle>
          </DialogHeader>
          {selectedPayment && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-medium">{formatCurrency(Number(selectedPayment.amountAzn))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Currency</span>
                <span>{selectedPayment.currency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Gateway</span>
                <span>{selectedPayment.gatewayName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={selectedPayment.status} type="payment" />
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date</span>
                <span>{formatDate(selectedPayment.createdAt, "dd MMM yyyy, HH:mm", locale)}</span>
              </div>
              {selectedPayment.gatewayTransactionId && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Transaction ID</span>
                  <code className="text-xs bg-muted px-2 py-0.5 rounded">{selectedPayment.gatewayTransactionId}</code>
                </div>
              )}
              {selectedPayment.receiptUrl && (
                <a
                  href={selectedPayment.receiptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center text-sm text-primary hover:underline mt-4"
                >
                  View Receipt
                </a>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
