"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function TaskStatusActions({
  taskId,
  status,
}: Readonly<{ taskId: string; status: string }>) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function setStatus(statusToSet: "published" | "closed" | "cancelled") {
    setLoading(statusToSet);
    setError("");
    try {
      const response = await fetch(`/api/v1/tasks/${taskId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: statusToSet }),
      });
      const result = (await response.json()) as { message?: string; next?: string };
      if (!response.ok) {
        setError(result.message ?? "Task status could not be changed.");
        return;
      }
      router.push(result.next ?? `/tasks/${taskId}`);
      router.refresh();
    } catch {
      setError("Task status could not be changed.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {status === "draft" ? (
        <Button onClick={() => setStatus("published")} disabled={loading !== null}>
          Publish task
        </Button>
      ) : null}
      {status === "draft" || status === "published" ? (
        <>
          <Button variant="secondary" onClick={() => setStatus("closed")} disabled={loading !== null}>
            Close task
          </Button>
          <Button variant="ghost" onClick={() => setStatus("cancelled")} disabled={loading !== null}>
            Cancel task
          </Button>
        </>
      ) : null}
      {error ? <p role="alert" className="w-full text-sm text-red-800">{error}</p> : null}
    </div>
  );
}
