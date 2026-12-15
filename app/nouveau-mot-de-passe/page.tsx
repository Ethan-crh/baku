import type { Metadata } from "next";
import { NewPasswordForm } from "@/components/PasswordResetForm";

export const metadata: Metadata = {
  title: "Nouveau mot de passe",
  robots: { index: false },
};

export default function NewPasswordPage() {
  return <NewPasswordForm />;
}
