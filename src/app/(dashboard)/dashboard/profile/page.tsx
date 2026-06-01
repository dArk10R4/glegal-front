"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

import { useAuthStore } from "@/stores/auth-store";
import { useLocale } from "@/lib/i18n/use-locale";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { usersApi } from "@/lib/api/users";
import { extractErrorMessage } from "@/lib/utils";
import { LANGUAGES_OPTIONS } from "@/lib/utils/constants";
import { SectionHeader } from "@/components/shared/section-header";
import type { Locale } from "@/lib/i18n/config";

const profileSchema = z.object({
  name: z.string().min(1).max(255),
  phone: z.string().optional(),
});
type ProfileFormData = z.infer<typeof profileSchema>;

const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});
type PasswordFormData = z.infer<typeof passwordSchema>;

export default function ProfilePage() {
  const { t } = useDictionary();
  const { locale, setLocale } = useLocale();
  const { user, setUser } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name || "", phone: user?.phone || "" },
  });

  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  async function onProfileSubmit(data: ProfileFormData) {
    try {
      const { data: updated } = await usersApi.updateMe(data);
      setUser(updated);
      toast.success(t("common.save"));
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
  }

  async function onPasswordSubmit(data: PasswordFormData) {
    try {
      await usersApi.changePassword(data.currentPassword, data.newPassword);
      passwordForm.reset();
      toast.success(t("auth.passwordResetSuccess"));
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
  }

  async function handleLanguageChange(value: string | null) {
    if (!value) return;
    try {
      await usersApi.updateMe({ languagePreference: value as import("@/types").Language });
      setLocale(value.toLowerCase() as Locale);
      toast.success(t("common.save"));
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <SectionHeader as="h1" title={t("dashboard.profile")} centered={false} />

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("auth.name")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t("auth.name")}</Label>
              <Input id="name" {...profileForm.register("name")} />
              {profileForm.formState.errors.name && (
                <p className="text-sm text-destructive">{profileForm.formState.errors.name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">{t("auth.email")}</Label>
              <Input id="email" value={user?.email || ""} disabled />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">{t("auth.phone")}</Label>
              <Input id="phone" type="tel" {...profileForm.register("phone")} />
            </div>
            <Button type="submit" disabled={profileForm.formState.isSubmitting}>
              {profileForm.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("common.save")}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Language</CardTitle>
        </CardHeader>
        <CardContent>
          <Select
            value={user?.languagePreference || locale.toUpperCase()}
            onValueChange={(v) => { if (v) handleLanguageChange(v); }}
            aria-label="Language"
          >
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES_OPTIONS.map((l) => (
                <SelectItem key={l.value} value={l.value.toUpperCase()}>
                  {l.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("auth.resetPassword")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">{t("auth.password")}</Label>
              <Input id="currentPassword" type="password" {...passwordForm.register("currentPassword")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newPassword">{t("auth.newPassword")}</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showPassword ? "text" : "password"}
                  {...passwordForm.register("newPassword")}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" tabIndex={-1}>
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {passwordForm.formState.errors.newPassword && (
                <p className="text-sm text-destructive">{passwordForm.formState.errors.newPassword.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">{t("auth.confirmPassword")}</Label>
              <Input id="confirmPassword" type="password" {...passwordForm.register("confirmPassword")} />
              {passwordForm.formState.errors.confirmPassword && (
                <p className="text-sm text-destructive">{passwordForm.formState.errors.confirmPassword.message}</p>
              )}
            </div>
            <Button type="submit" disabled={passwordForm.formState.isSubmitting}>
              {passwordForm.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("auth.resetPassword")}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
