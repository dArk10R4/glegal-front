import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "./reset-password-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Şifrəni Sıfırla",
  description: "Yeni şifrənizi təyin edin",
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[400px] w-full rounded-xl" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
