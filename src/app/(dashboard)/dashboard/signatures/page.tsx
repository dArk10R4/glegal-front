"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { PenTool, FileText, Download } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionHeader } from "@/components/shared/section-header";
import { FadeIn } from "@/components/motion/fade-in";

import { signaturesApi } from "@/lib/api/signatures";
import { documentsApi } from "@/lib/api/documents";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { useLocale } from "@/lib/i18n/use-locale";
import { formatDate } from "@/lib/utils/format-date";
import { toast } from "sonner";
import { extractErrorMessage } from "@/lib/utils";
import type { Signature } from "@/types";

const statusColors: Record<string, string> = {
  PENDING: "bg-warning/15 text-warning-foreground border-warning/30",
  VIEWED: "bg-primary/10 text-primary border-primary/20",
  SIGNED: "bg-success/15 text-success border-success/30",
  EXPIRED: "bg-muted text-muted-foreground border-border",
};

export default function ClientSignaturesPage() {
  const { t } = useDictionary();
  const { locale } = useLocale();

  const { data, isLoading } = useQuery({
    queryKey: ["client-signatures"],
    queryFn: () => signaturesApi.getClientSignatures(),
  });

  const raw = data?.data as unknown;
  const signatures: Signature[] = Array.isArray(raw) ? raw : ((raw as Record<string, unknown>)?.items as Signature[]) ?? [];

  async function handleDownload(docId: string) {
    try {
      const { data } = await documentsApi.getClientDownloadUrl(docId);
      window.open(data.url, "_blank");
    } catch (e) { toast.error(extractErrorMessage(e)); }
  }

  return (
    <div className="space-y-6">
      <SectionHeader as="h1" title={t("signatures.title")} centered={false} />

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
      ) : signatures.length === 0 ? (
        <EmptyState icon={PenTool} title={t("common.noResults")} />
      ) : (
        <div className="space-y-3">
          {signatures.map((sig, i) => (
            <FadeIn key={sig.id} delay={i * 0.03}>
              <Card>
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{sig.document?.fileName || "Document"}</p>
                    {sig.message && <p className="text-sm text-muted-foreground truncate">"{sig.message}"</p>}
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Expires: {formatDate(sig.expiresAt, "dd MMM yyyy", locale)}
                      {sig.signedAt && ` · Signed: ${formatDate(sig.signedAt, "dd MMM yyyy", locale)}`}
                    </p>
                  </div>
                  <Badge variant="outline" className={statusColors[sig.status] || ""}>{sig.status}</Badge>
                  {(sig.status === "PENDING" || sig.status === "VIEWED") && (
                    <Button size="sm" render={<Link href={`/dashboard/signatures/${sig.id}`} />}>
                      <PenTool className="mr-1 h-3 w-3" /> {t("signatures.sign")}
                    </Button>
                  )}
                  {sig.status === "SIGNED" && sig.signedFileKey && (
                    <Button variant="outline" size="sm" onClick={() => handleDownload(sig.documentId)}>
                      <Download className="mr-1 h-3 w-3" /> {t("common.download")}
                    </Button>
                  )}
                </CardContent>
              </Card>
            </FadeIn>
          ))}
        </div>
      )}
    </div>
  );
}
