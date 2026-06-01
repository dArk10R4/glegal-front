import type {
  UserRole,
  BookingStatus,
  PaymentStatus,
  SignatureStatus,
  MeetingType,
  RecurrenceType,
  NotificationType,
  NotificationChannel,
  FirmMemberRole,
  Language,
} from "./enums";

export interface User {
  id: string;
  email: string;
  phone: string | null;
  name: string;
  role: UserRole;
  avatarUrl: string | null;
  languagePreference: Language;
  notificationPreferences: Record<string, unknown>;
  asanId: string | null;
  emailVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Lawyer {
  id: string;
  userId: string;
  firmId: string | null;
  barNumber: string | null;
  bio: string | null;
  practiceAreas: string[];
  languages: string[];
  education: Education[];
  experienceYears: number;
  officeAddress: string | null;
  videoCallLink: string | null;
  isVerified: boolean;
  isActive: boolean;
  ratingAvg: number;
  reviewCount: number;
  slug: string;
  bufferMinutes: number;
  firmMemberRole: FirmMemberRole | null;
  createdAt: string;
  updatedAt: string;
  user?: User;
  firm?: Firm;
  services?: Service[];
}

export interface Education {
  institution: string;
  degree: string;
  year: number;
}

export interface Firm {
  id: string;
  name: string;
  description: string | null;
  logoUrl: string | null;
  address: string | null;
  website: string | null;
  practiceAreas: string[];
  slug: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lawyers?: Lawyer[];
}

export interface Service {
  id: string;
  lawyerId: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  priceAzn: number;
  isRecurring: boolean;
  recurrenceType: RecurrenceType | null;
  meetingType: MeetingType;
  isActive: boolean;
  maxPerDay: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface TimeSlot {
  id: string;
  lawyerId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isBlocked: boolean;
  blockedDate: string | null;
  createdAt: string;
}

export interface Booking {
  id: string;
  clientId: string;
  lawyerId: string;
  serviceId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  meetingType: MeetingType;
  meetingLink: string | null;
  clientNotes: string | null;
  cancellationReason: string | null;
  idempotencyKey: string | null;
  createdAt: string;
  updatedAt: string;
  client?: User;
  lawyer?: Lawyer;
  service?: Service;
  payment?: Payment;
  review?: Review;
}

export interface Payment {
  id: string;
  bookingId: string;
  clientId: string;
  amountAzn: number;
  currency: string;
  gatewayName: string;
  gatewayTransactionId: string | null;
  status: PaymentStatus;
  receiptUrl: string | null;
  refundAmountAzn: number | null;
  idempotencyKey: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id: string;
  uploadedById: string;
  clientId: string | null;
  lawyerId: string | null;
  folderName: string | null;
  fileName: string;
  fileKey: string;
  fileSize: number;
  mimeType: string;
  isSharedWithClient: boolean;
  createdAt: string;
}

export interface Signature {
  id: string;
  documentId: string;
  requestedById: string;
  assignedToId: string;
  status: SignatureStatus;
  signatureFields: SignatureField[];
  message: string | null;
  signedAt: string | null;
  reminderSentAt: string | null;
  expiresAt: string;
  signedFileKey: string | null;
  createdAt: string;
  document?: Document;
}

export interface SignatureField {
  x: number;
  y: number;
  width: number;
  height: number;
  page: number;
  type: "signature" | "date" | "initials";
}

export interface Conversation {
  id: string;
  clientId: string;
  lawyerId: string;
  lastMessageAt: string | null;
  createdAt: string;
  client?: User;
  lawyer?: Lawyer;
  messages?: Message[];
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  attachmentKey: string | null;
  attachmentName: string | null;
  isRead: boolean;
  createdAt: string;
  sender?: User;
}

export interface Review {
  id: string;
  bookingId: string;
  clientId: string;
  lawyerId: string;
  rating: number;
  comment: string | null;
  isPublished: boolean;
  createdAt: string;
  client?: User;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  body: string;
  excerpt: string | null;
  authorName: string;
  category: string;
  thumbnailUrl: string | null;
  tags: string[];
  isPublished: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, unknown>;
  isRead: boolean;
  channel: NotificationChannel;
  createdAt: string;
}
