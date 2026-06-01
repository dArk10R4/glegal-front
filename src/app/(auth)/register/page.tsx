import type { Metadata } from "next";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "Qeydiyyat",
  description: "GLegal-da yeni hesab yaradın",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
