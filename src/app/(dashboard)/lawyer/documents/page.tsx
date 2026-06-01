"use client";

import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FileText, Upload, Download, Trash2, Share2, Loader2, File, Image } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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

function getFileIcon(mime: string) { return mime.startsWith("image/") ? Image : mime.includes("pdf") ? FileText : File; }
function formatSize(b: number) { return b < 1024 * 1024 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`; }

export default function LawyerDocumentsPage() {
  const { t } = useDictionary();
  const { locale } = useLocale();
  const queryClient = useQueryClient();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);

  const { data, isLoading } = useQuery({ queryKey: ["lawyer-documents"], queryFn: () => documentsApi.getLawyerDocuments() });
  const rawDocs = data?.data as unknown;
  const documents: Document[] = Array.isArray(rawDocs) ? rawDocs : ((rawDocs as Record<string, unknown>)?.items as Document[]) ?? [];

  const shareMutation = useMutation({
    mutationFn: (id: string) => documentsApi.shareLawyerDocument(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["lawyer-documents"] }); toast.success("Shared"); },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => documentsApi.deleteLawyerDocument(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["lawyer-documents"] }); toast.success(t("common.delete")); },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  async function handleDownload(id: string) {
    try { const { data } = await documentsApi.getLawyerDownloadUrl(id); window.open(data.url, "_blank"); } catch (e) { toast.error(extractErrorMessage(e)); }
  }

  const handleUpload = useCallback(async (files: FileList | null) => {
    if (!files) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) { const fd = new FormData(); fd.append("file", file); await documentsApi.uploadLawyerDocument(fd); }
      queryClient.invalidateQueries({ queryKey: ["lawyer-documents"] });
      setUploadOpen(false);
      toast.success(t("common.upload"));
    } catch (e) { toast.error(extractErrorMessage(e)); }
    setUploading(false);
  }, [queryClient, t]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <SectionHeader title={t("dashboard.documents")} centered={false} className="mb-0" />
        <Button onClick={() => setUploadOpen(true)}><Upload className="mr-2 h-4 w-4" />{t("common.upload")}</Button>
      </div>

      {isLoading ? <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      : documents.length === 0 ? <EmptyState icon={FileText} title={t("common.noResults")} action={<Button onClick={() => setUploadOpen(true)}><Upload className="mr-2 h-4 w-4" />{t("common.upload")}</Button>} />
      : (
        <div className="space-y-2">
          {documents.map((doc, i) => {
            const Icon = getFileIcon(doc.mimeType);
            return (
              <FadeIn key={doc.id} delay={i * 0.03}>
                <Card>
                  <CardContent className="flex items-center gap-4 p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted"><Icon className="h-5 w-5 text-muted-foreground" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{doc.fileName}</p>
                      <p className="text-xs text-muted-foreground">{formatSize(doc.fileSize)} · {formatRelativeTime(doc.createdAt, locale)}</p>
                    </div>
                    {doc.isSharedWithClient && <Badge variant="secondary" className="text-xs">Shared</Badge>}
                    <div className="flex items-center gap-1">
                      {!doc.isSharedWithClient && (
                        <Button variant="ghost" size="icon-sm" onClick={() => shareMutation.mutate(doc.id)} title="Share with client">
                          <Share2 className="h-4 w-4" />
                        </Button>
                      )}
                      <Button variant="ghost" size="icon-sm" onClick={() => handleDownload(doc.id)}><Download className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon-sm" className="text-destructive" onClick={() => deleteMutation.mutate(doc.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </CardContent>
                </Card>
              </FadeIn>
            );
          })}
        </div>
      )}

      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent><DialogHeader><DialogTitle>{t("common.upload")}</DialogTitle></DialogHeader>
          <div onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={(e) => { e.preventDefault(); setDragOver(false); handleUpload(e.dataTransfer.files); }}
            className={cn("flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors", dragOver ? "border-gold bg-gold/5" : "border-border")}>
            <Upload className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="mb-1 text-sm font-medium">Drag & drop files here</p>
            <p className="text-xs text-muted-foreground mb-4">PDF, DOCX, JPG, PNG</p>
            <Button variant="outline" onClick={() => { const i = document.createElement("input"); i.type = "file"; i.multiple = true; i.accept = ".pdf,.docx,.jpg,.jpeg,.png"; i.onchange = (e) => handleUpload((e.target as HTMLInputElement).files); i.click(); }}>
              {uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null} Choose Files
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
