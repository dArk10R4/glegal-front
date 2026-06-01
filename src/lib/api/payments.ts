import apiClient from "./client";
import type {
  Payment,
  PaginatedResponse,
  PaymentInitiateRequest,
  PaymentResult,
  PaymentGateway,
} from "@/types";

export const paymentsApi = {
  initiate(data: PaymentInitiateRequest) {
    return apiClient.post<PaymentResult>("/payments/initiate", data);
  },

  getGateways() {
    return apiClient.get<PaymentGateway[]>("/payments/gateways");
  },

  getClientPayments(params?: { page?: number; limit?: number }) {
    return apiClient.get<PaginatedResponse<Payment>>("/client/payments", {
      params,
    });
  },

  getClientPayment(id: string) {
    return apiClient.get<Payment>(`/client/payments/${id}`);
  },
};
