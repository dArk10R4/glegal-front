import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Düzgün e-poçt daxil edin"),
  password: z.string().min(8, "Şifrə minimum 8 simvol olmalıdır"),
});

export const registerSchema = z.object({
  name: z.string().min(1, "Ad tələb olunur").max(255),
  email: z.string().email("Düzgün e-poçt daxil edin"),
  password: z.string().min(8, "Şifrə minimum 8 simvol olmalıdır").max(128),
  phone: z.string().optional(),
  role: z.enum(["CLIENT", "LAWYER"]).default("CLIENT"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Düzgün e-poçt daxil edin"),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(8, "Şifrə minimum 8 simvol olmalıdır").max(128),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Şifrələr uyğun gəlmir",
  path: ["confirmPassword"],
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
