import type { Metadata } from "next";
import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata: Metadata = {
  title: "Şifrəni Unutmusunuz",
  description: "Şifrənizi sıfırlayın",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
