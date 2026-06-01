"use client";

import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  FileText,
  Image,
  Upload,
  Download,
  Trash2,
  Loader2,
  File,
} from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader } from "@/components/shared/section-header";
import { EmptyState } from "@/components/shared/empty-state";
import { FadeIn } from "@/components/motion/fade-in";

import { documentsApi } from "@/lib/api/documents";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { useLocale } from "@/lib/i18n/use-locale";
import { formatRelativeTime } from "@/lib/utils/format-date";
import { extractErrorMessage, cn } from "@/lib/utils";
import type { Document } from "@/types";

function getFileIcon(mimeType: string) {
  if (mimeType.startsWith("image/")) return Image;
  if (mimeType.includes("pdf")) return FileText;
  return File;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function DocumentsPage() {
  const { t } = useDictionary();
  const { locale } = useLocale();
  const queryClient = useQueryClient();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["documents"],
    queryFn: () => documentsApi.getClientDocuments(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => documentsApi.deleteClientDocument(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success(t("common.delete"));
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  });

  const rawDocs = data?.data as unknown;
  const documents: Document[] = Array.isArray(rawDocs) ? rawDocs : ((rawDocs as Record<string, unknown>)?.items as Document[]) ?? [];

  async function handleDownload(id: string, fileName: string) {
    try {
      const { data } = await documentsApi.getClientDownloadUrl(id);
      window.open(data.url, "_blank");
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
  }

  const handleUpload = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);
        await documentsApi.uploadClientDocument(formData);
      }
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      setUploadOpen(false);
      toast.success(t("common.upload"));
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
    setUploading(false);
  }, [queryClient, t]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <SectionHeader as="h1" title={t("dashboard.documents")} centered={false} className="mb-0" />
        <Button onClick={() => setUploadOpen(true)}>
          <Upload className="mr-2 h-4 w-4" />
          {t("common.upload")}
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
        </div>
      ) : documents.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={t("common.noResults")}
          action={
            <Button onClick={() => setUploadOpen(true)}>
              <Upload className="mr-2 h-4 w-4" />
              {t("common.upload")}
            </Button>
          }
        />
      ) : (
        <div className="space-y-2">
          {documents.map((doc, i) => {
            const Icon = getFileIcon(doc.mimeType);
            return (
              <FadeIn key={doc.id} delay={i * 0.03}>
                <Card>
                  <CardContent className="flex items-center gap-4 p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                      <Icon className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{doc.fileName}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(doc.fileSize)} · {formatRelativeTime(doc.createdAt, locale)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDownload(doc.id, doc.fileName)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => deleteMutation.mutate(doc.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </FadeIn>
            );
          })}
        </div>
      )}

      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("common.upload")}</DialogTitle>
          </DialogHeader>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); handleUpload(e.dataTransfer.files); }}
            className={cn(
              "flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors",
              dragOver ? "border-gold bg-gold/5" : "border-border",
            )}
          >
            <Upload className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="mb-1 text-sm font-medium">Drag & drop files here</p>
            <p className="text-xs text-muted-foreground mb-4">PDF, DOCX, JPG, PNG</p>
            <Button variant="outline" onClick={() => {
              const input = document.createElement("input");
              input.type = "file";
              input.multiple = true;
              input.accept = ".pdf,.docx,.jpg,.jpeg,.png";
              input.onchange = (e) => handleUpload((e.target as HTMLInputElement).files);
              input.click();
            }}>
              {uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Choose Files
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
