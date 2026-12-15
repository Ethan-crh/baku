import type { Metadata } from "next";
import { ResetRequestForm } from "@/components/PasswordResetForm";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function ForgotPasswordPage() {
  return <ResetRequestForm />;
}
