import apiClient from "./client";
import type { Signature, PaginatedResponse, SignatureField } from "@/types";

export interface CreateSignatureRequest {
  documentId: string;
  assignedToId: string;
  signatureFields: SignatureField[];
  message?: string;
  expiresInDays?: number;
}

export interface SignDocumentData {
  signatures: { fieldIndex: number; imageBase64: string }[];
}

export const signaturesApi = {
  createRequest(data: CreateSignatureRequest) {
    return apiClient.post<Signature>("/lawyer/signatures/request", data);
  },

  getLawyerSignatures(params?: { page?: number; limit?: number }) {
    return apiClient.get<PaginatedResponse<Signature>>("/lawyer/signatures", {
      params,
    });
  },

  sendReminder(id: string) {
    return apiClient.put(`/lawyer/signatures/${id}/remind`);
  },

  getClientSignatures(params?: { page?: number; limit?: number }) {
    return apiClient.get<PaginatedResponse<Signature>>("/client/signatures", {
      params,
    });
  },

  getClientSignature(id: string) {
    return apiClient.get<Signature>(`/client/signatures/${id}`);
  },

  markViewed(id: string) {
    return apiClient.put(`/client/signatures/${id}/viewed`);
  },

  sign(id: string, data: SignDocumentData) {
    return apiClient.post(`/client/signatures/${id}/sign`, data);
  },
};
