import type { Metadata } from "next";
import { AuthForm } from "@/components/shared/auth-form";

export const metadata: Metadata = { title: "Create account · BHAI BHAI" };

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
