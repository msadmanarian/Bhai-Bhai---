"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = (await response.json()) as { message?: string; next?: string };
      if (!response.ok) {
        setMessage(result.message ?? "Password could not be updated.");
        return;
      }
      router.replace(result.next ?? "/dashboard");
      router.refresh();
    } catch {
      setMessage("Password could not be updated.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-black text-ink">Choose a new password</h1>
      <p className="mt-2 text-sm leading-6 text-ink-muted">Use at least 8 characters.</p>
      <form className="mt-8 space-y-5" onSubmit={submit}>
        <label className="block text-sm font-bold text-ink">
          New password
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={72}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-2 min-h-12 w-full rounded-radius-md border border-line bg-white px-3.5 text-base text-ink outline-none focus:border-emerald focus:ring-3 focus:ring-mint"
          />
        </label>
        {message ? <p role="alert" className="text-sm text-red-800">{message}</p> : null}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Please wait…" : "Update password"}
        </Button>
      </form>
    </div>
  );
}
