"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

import { loginSchema, type LoginFormData } from "@/lib/validators/auth";
import { useAuthStore } from "@/stores/auth-store";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { extractErrorMessage } from "@/lib/utils";

interface AuthGateModalProps {
  open: boolean;
}

export function AuthGateModal({ open }: AuthGateModalProps) {
  const { t } = useDictionary();
  const login = useAuthStore((s) => s.login);
  const registerAction = useAuthStore((s) => s.register);

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  async function handleLogin(data: LoginFormData) {
    try {
      await login(data.email, data.password);
      toast.success(t("auth.loginButton"));
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
  }

  async function handleRegister() {
    if (!regName || !regEmail || !regPassword) return;
    setRegLoading(true);
    try {
      await registerAction({
        name: regName,
        email: regEmail,
        password: regPassword,
        role: "CLIENT",
      });
      toast.success(t("auth.registerButton"));
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
    setRegLoading(false);
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{t("booking.loginRequired")}</DialogTitle>
          <DialogDescription>{t("booking.loginToBook")}</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="login" className="flex-1">
              {t("auth.loginButton")}
            </TabsTrigger>
            <TabsTrigger value="register" className="flex-1">
              {t("auth.registerButton")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="mt-4">
            <form
              onSubmit={loginForm.handleSubmit(handleLogin)}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="login-email">{t("auth.email")}</Label>
                <Input
                  id="login-email"
                  type="email"
                  {...loginForm.register("email")}
                />
                {loginForm.formState.errors.email && (
                  <p className="text-sm text-destructive">
                    {loginForm.formState.errors.email.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password">{t("auth.password")}</Label>
                <Input
                  id="login-password"
                  type="password"
                  {...loginForm.register("password")}
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={loginForm.formState.isSubmitting}
              >
                {loginForm.formState.isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {t("auth.loginButton")}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="register" className="mt-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>{t("auth.name")}</Label>
                <Input
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>{t("auth.email")}</Label>
                <Input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>{t("auth.password")}</Label>
                <Input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                />
              </div>
              <Button
                className="w-full"
                disabled={regLoading}
                onClick={handleRegister}
              >
                {regLoading && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {t("auth.registerButton")}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
