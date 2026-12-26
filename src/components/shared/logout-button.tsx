"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";

export function LogoutButton({ compact = false }: Readonly<{ compact?: boolean }>) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={loading}
      className={
        compact
          ? "grid size-11 place-items-center rounded-radius-md border border-line text-ink disabled:opacity-50"
          : "flex min-h-11 w-full items-center gap-3 rounded-radius-md px-3 text-sm font-bold text-ink-muted hover:bg-surface hover:text-ink disabled:opacity-50"
      }
      aria-label={loading ? "Signing out" : "Sign out"}
    >
      <LogOut aria-hidden="true" className="size-5" />
      {compact ? null : loading ? "Signing out…" : "Sign out"}
    </button>
  );
}
