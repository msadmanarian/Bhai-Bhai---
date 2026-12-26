"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useLanguage } from "@/i18n/language-provider";
import { Button } from "@/components/ui/button";
import { loginSchema, registrationSchema } from "@/lib/validations/forms";

type AuthFormProps = {
  mode: "login" | "register";
};

export function AuthForm({ mode }: AuthFormProps) {
  const { dictionary } = useLanguage();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const isRegister = mode === "register";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const form = new FormData(event.currentTarget);
    const values = isRegister
      ? {
          name: String(form.get("name") ?? ""),
          email: String(form.get("email") ?? ""),
          password: String(form.get("password") ?? ""),
        }
      : {
          email: String(form.get("email") ?? ""),
          password: String(form.get("password") ?? ""),
        };
    const parsed = isRegister ? registrationSchema.safeParse(values) : loginSchema.safeParse(values);

    if (!parsed.success) {
      setError("Please check your name, email, and password.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(isRegister ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const result = (await response.json()) as { message?: string; next?: string };

      if (!response.ok) {
        setError(result.message ?? "The request could not be completed.");
        return;
      }

      router.replace(result.next ?? (isRegister ? "/login" : "/dashboard"));
      router.refresh();
    } catch {
      setError("The request could not be completed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-black tracking-tight text-ink">
          {isRegister ? dictionary.auth.registerTitle : dictionary.auth.loginTitle}
        </h1>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          {isRegister ? dictionary.auth.registerDescription : dictionary.auth.loginDescription}
        </p>
      </div>
      <form className="space-y-5" aria-label={isRegister ? dictionary.auth.registerTitle : dictionary.auth.loginTitle} onSubmit={handleSubmit}>
        {isRegister ? (
          <label className="block text-sm font-bold text-ink">
            {dictionary.auth.nameLabel}
            <input
              className="mt-2 min-h-12 w-full rounded-radius-md border border-line bg-white px-3.5 text-base text-ink outline-none transition-shadow placeholder:text-ink-faint focus:border-emerald focus:ring-3 focus:ring-mint"
              name="name"
              autoComplete="name"
            />
          </label>
        ) : null}
        <label className="block text-sm font-bold text-ink">
          {dictionary.auth.emailLabel}
          <input
            className="mt-2 min-h-12 w-full rounded-radius-md border border-line bg-white px-3.5 text-base text-ink outline-none transition-shadow placeholder:text-ink-faint focus:border-emerald focus:ring-3 focus:ring-mint"
            name="email"
            type="email"
            autoComplete="email"
          />
        </label>
        <label className="block text-sm font-bold text-ink">
          {dictionary.auth.passwordLabel}
          <input
            className="mt-2 min-h-12 w-full rounded-radius-md border border-line bg-white px-3.5 text-base text-ink outline-none transition-shadow placeholder:text-ink-faint focus:border-emerald focus:ring-3 focus:ring-mint"
            name="password"
            type="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
          />
        </label>
        {!isRegister ? (
          <div className="text-right">
            <Link href="/forgot-password" className="text-sm font-bold text-emerald hover:underline">
              Forgot password?
            </Link>
          </div>
        ) : null}
        {error ? (
          <p role="alert" className="rounded-radius-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">
            {error}
          </p>
        ) : null}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Please wait…" : isRegister ? dictionary.auth.registerLabel : dictionary.auth.continueLabel}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-muted">
        {isRegister ? dictionary.auth.loginPrompt : dictionary.auth.registerPrompt}{" "}
        <Link href={isRegister ? "/login" : "/register"} className="font-bold text-emerald underline-offset-4 hover:underline">
          {isRegister ? dictionary.common.signIn : dictionary.common.getStarted}
        </Link>
      </p>
    </div>
  );
}
