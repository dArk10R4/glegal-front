export interface ApiResponse<T> {
  data: T;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  name: string;
  password: string;
  phone?: string;
  role?: "CLIENT" | "LAWYER";
}

export interface PaymentInitiateRequest {
  bookingId: string;
  gatewayName: string;
  returnUrl: string;
  cancelUrl: string;
}

export interface PaymentGatewayResponse {
  type: "redirect" | "qr" | "manual";
  url?: string;
  qrData?: string;
  deepLink?: string;
  instructions?: string;
  reference?: string;
  transactionId?: string;
}

export interface PaymentResult {
  payment: import("./models").Payment;
  gateway: PaymentGatewayResponse;
}

export interface PaymentGateway {
  name: string;
  displayName?: string;
  type?: string;
}

export interface AvailableSlot {
  date: string;
  slots: { time: string; available: boolean }[];
}

export interface LawyerSearchParams {
  q?: string;
  area?: string;
  lang?: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  experienceMin?: number;
  experienceMax?: number;
  isFirmMember?: boolean;
  sortBy?: "rating" | "price_asc" | "price_desc" | "experience" | "newest";
  page?: number;
  size?: number;
}
