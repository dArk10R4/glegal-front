"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { PenTool, FileText, Check, Clock, Loader2, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { SignaturePad } from "./_components/signature-pad";

import { signaturesApi } from "@/lib/api/signatures";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { useLocale } from "@/lib/i18n/use-locale";
import { formatDate } from "@/lib/utils/format-date";
import { extractErrorMessage, cn } from "@/lib/utils";
import type { Signature, SignatureField } from "@/types";

const fieldTypeLabels: Record<string, string> = {
  signature: "Signature",
  date: "Date",
  initials: "Initials",
};

export default function SignDocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { t } = useDictionary();
  const { locale } = useLocale();

  const [signedFields, setSignedFields] = useState<Record<number, string>>({});
  const [activeFieldIndex, setActiveFieldIndex] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["signature", id],
    queryFn: () => signaturesApi.getClientSignature(id),
  });

  const signature = data?.data as Signature | undefined;

  useEffect(() => {
    if (signature && signature.status === "PENDING") {
      signaturesApi.markViewed(id).catch(() => {});
    }
  }, [signature, id]);

  const fields: SignatureField[] = signature?.signatureFields || [];
  const allFieldsSigned = fields.length > 0 && fields.every((_, i) => signedFields[i]);

  function handleFieldSigned(index: number, imageBase64: string) {
    setSignedFields((prev) => ({ ...prev, [index]: imageBase64 }));
    setActiveFieldIndex(null);
  }

  async function handleSubmit() {
    setSubmitting(true);
    try {
      const signatures = Object.entries(signedFields).map(([idx, img]) => ({
        fieldIndex: Number(idx),
        imageBase64: img,
      }));
      await signaturesApi.sign(id, { signatures });
      toast.success(t("signatures.signSuccess"));
      router.push("/dashboard/signatures");
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
    setSubmitting(false);
  }

  if (isLoading) {
    return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>;
  }

  if (!signature) {
    return <div className="text-center py-10 text-muted-foreground">Signature request not found</div>;
  }

  return (
    <div className="max-w-2xl space-y-6">
      <Breadcrumbs items={[{ label: t("signatures.title"), href: "/dashboard/signatures" }, { label: t("signatures.sign") }]} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {signature.document?.fileName || "Document"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {signature.message && (
            <p className="text-muted-foreground italic">"{signature.message}"</p>
          )}
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            Expires: {formatDate(signature.expiresAt, "dd MMM yyyy", locale)}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("signatures.fieldsToSign")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {fields.map((field, i) => (
            <div
              key={i}
              className={cn(
                "flex items-center justify-between rounded-lg border p-3",
                signedFields[i] ? "border-success/50 bg-success/5" : "border-border",
              )}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded bg-muted text-xs font-mono">
                  P{field.page + 1}
                </div>
                <div>
                  <p className="text-sm font-medium">{fieldTypeLabels[field.type] || field.type}</p>
                  <p className="text-xs text-muted-foreground">Page {field.page + 1}</p>
                </div>
              </div>
              {signedFields[i] ? (
                <Badge variant="outline" className="bg-success/15 text-success border-success/30">
                  <Check className="mr-1 h-3 w-3" /> Signed
                </Badge>
              ) : (
                <Button size="sm" onClick={() => setActiveFieldIndex(i)}>
                  <PenTool className="mr-1 h-3 w-3" /> Sign
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Button
        className="w-full"
        size="lg"
        disabled={!allFieldsSigned || submitting}
        onClick={handleSubmit}
      >
        {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {t("signatures.submitSignatures")}
      </Button>

      <Dialog open={activeFieldIndex !== null} onOpenChange={(open) => { if (!open) setActiveFieldIndex(null); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {activeFieldIndex !== null && `Sign — ${fieldTypeLabels[fields[activeFieldIndex]?.type] || "Field"} (Page ${(fields[activeFieldIndex]?.page ?? 0) + 1})`}
            </DialogTitle>
          </DialogHeader>
          {activeFieldIndex !== null && (
            <SignaturePad
              onDone={(img) => handleFieldSigned(activeFieldIndex, img)}
              onCancel={() => setActiveFieldIndex(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
