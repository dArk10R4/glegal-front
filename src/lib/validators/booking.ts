import { z } from "zod";

export const createBookingSchema = z.object({
  lawyerId: z.string().min(1),
  serviceId: z.string().min(1),
  date: z.string().min(1, "Tarix seçin"),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Vaxt seçin"),
  meetingType: z.enum(["ONLINE", "IN_PERSON", "BOTH"]),
  clientNotes: z.string().max(2000).optional(),
  idempotencyKey: z.string().min(1),
});

export type CreateBookingFormData = z.infer<typeof createBookingSchema>;
