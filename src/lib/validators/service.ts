import { z } from "zod";

export const createServiceSchema = z.object({
  name: z.string().min(1, "Xidmət adı tələb olunur").max(255),
  description: z.string().max(2000).optional(),
  durationMinutes: z.number().min(15).max(480),
  priceAzn: z.number().min(0, "Qiymət mənfi ola bilməz"),
  meetingType: z.enum(["ONLINE", "IN_PERSON", "BOTH"]),
  isRecurring: z.boolean().default(false),
  recurrenceType: z.enum(["WEEKLY", "BIWEEKLY", "MONTHLY"]).optional(),
  maxPerDay: z.number().min(1).optional(),
});

export type CreateServiceFormData = z.infer<typeof createServiceSchema>;
