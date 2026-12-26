"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/auth/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = (await response.json()) as { message?: string };
      setMessage(result.message ?? "Recovery could not be started.");
    } catch {
      setMessage("Recovery could not be started. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-black text-ink">Reset your password</h1>
      <p className="mt-2 text-sm leading-6 text-ink-muted">
        Enter the email associated with your account.
      </p>
      <form className="mt-8 space-y-5" onSubmit={submit}>
        <label className="block text-sm font-bold text-ink">
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-2 min-h-12 w-full rounded-radius-md border border-line bg-white px-3.5 text-base text-ink outline-none focus:border-emerald focus:ring-3 focus:ring-mint"
          />
        </label>
        {message ? <p role="status" className="text-sm text-ink-muted">{message}</p> : null}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Please wait…" : "Send recovery email"}
        </Button>
      </form>
      <Link href="/login" className="mt-6 inline-block text-sm font-bold text-emerald hover:underline">
        Back to sign in
      </Link>
    </div>
  );
}
