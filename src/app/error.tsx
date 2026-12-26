"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: Readonly<{ error: Error & { digest?: string }; reset: () => void }>) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-screen place-items-center bg-surface px-4">
      <div className="w-full max-w-md rounded-radius-lg border border-line bg-white p-6 text-center shadow-card">
        <AlertTriangle aria-hidden="true" className="mx-auto size-8 text-saffron" />
        <h1 className="mt-4 text-xl font-black text-ink">Something went wrong</h1>
        <p className="mt-2 text-sm leading-6 text-ink-muted">Please try again. Your information has not been submitted.</p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 min-h-11 rounded-radius-md bg-ink px-5 text-sm font-bold text-white"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
