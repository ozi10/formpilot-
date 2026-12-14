import type { Metadata } from "next";
import { ForgotForm } from "@/components/PasswordForms";
import { AuthShell } from "@/components/AuthShell";

export const metadata: Metadata = { title: "Reset password" };

export default function Page() {
  return (
    <AuthShell side="password" title="Reset your password" sub="Enter your email and we’ll send a link to choose a new one.">
      <ForgotForm />
    </AuthShell>
  );
}
