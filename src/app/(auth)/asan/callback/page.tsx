"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, AlertTriangle, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { authApi } from "@/lib/api/auth";
import { useAuthStore } from "@/stores/auth-store";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { extractErrorMessage } from "@/lib/utils";

const roleRedirects: Record<string, string> = {
  CLIENT: "/dashboard",
  LAWYER: "/lawyer",
  FIRM_ADMIN: "/firm",
  ADMIN: "/dashboard",
};

export default function AsanCallbackPage() {
  return (
    <Suspense
      fallback={
        <Card>
          <CardHeader className="text-center">
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-muted-foreground" />
          </CardHeader>
        </Card>
      }
    >
      <AsanCallbackContent />
    </Suspense>
  );
}

function AsanCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const loginWithTokens = useAuthStore((s) => s.loginWithTokens);
  const { t } = useDictionary();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const savedState = sessionStorage.getItem("glegal_asan_state");
    const callbackUrl =
      sessionStorage.getItem("glegal_asan_callback_url") || "/";

    sessionStorage.removeItem("glegal_asan_state");
    sessionStorage.removeItem("glegal_asan_callback_url");

    if (!code || !state) {
      setError("Missing authorization parameters");
      return;
    }

    if (state !== savedState) {
      setError("Invalid state parameter. Please try again.");
      return;
    }

    (async () => {
      try {
        const { data } = await authApi.asanCallback(code, state);
        await loginWithTokens(data.accessToken, data.refreshToken);

        const user = useAuthStore.getState().user;
        const redirectTo =
          callbackUrl !== "/"
            ? callbackUrl
            : roleRedirects[user?.role || "CLIENT"] || "/dashboard";
        router.replace(redirectTo);
      } catch (err) {
        setError(extractErrorMessage(err));
      }
    })();
  }, [searchParams, router, loginWithTokens]);

  return (
    <Card>
      <AnimatePresence mode="wait">
        {!error ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <CardHeader className="text-center">
              <div className="mx-auto mb-2">
                <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" />
              </div>
              <CardTitle>{t("auth.processingAsan")}</CardTitle>
            </CardHeader>
          </motion.div>
        ) : (
          <motion.div
            key="error"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <CardHeader className="text-center">
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
                <AlertTriangle className="h-6 w-6 text-destructive" />
              </div>
              <CardTitle>{t("auth.emailVerifyError")}</CardTitle>
              <CardDescription>{error}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full"
                render={<Link href="/login" />}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                {t("auth.backToLogin")}
              </Button>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
