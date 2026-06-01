import apiClient from "./client";
import type { Document, PaginatedResponse } from "@/types";

export const documentsApi = {
  getClientDocuments(params?: { page?: number; limit?: number }) {
    return apiClient.get<PaginatedResponse<Document>>("/client/documents", {
      params,
    });
  },

  uploadClientDocument(formData: FormData) {
    return apiClient.post<Document>("/client/documents", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  getClientDownloadUrl(id: string) {
    return apiClient.get<{ url: string }>(`/client/documents/${id}/download`);
  },

  deleteClientDocument(id: string) {
    return apiClient.delete(`/client/documents/${id}`);
  },

  getLawyerDocuments(params?: {
    clientId?: string;
    page?: number;
    limit?: number;
  }) {
    return apiClient.get<PaginatedResponse<Document>>("/lawyer/documents", {
      params,
    });
  },

  uploadLawyerDocument(formData: FormData) {
    return apiClient.post<Document>("/lawyer/documents", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  shareLawyerDocument(id: string) {
    return apiClient.post(`/lawyer/documents/${id}/share`);
  },

  getLawyerDownloadUrl(id: string) {
    return apiClient.get<{ url: string }>(`/lawyer/documents/${id}/download`);
  },

  deleteLawyerDocument(id: string) {
    return apiClient.delete(`/lawyer/documents/${id}`);
  },
};
