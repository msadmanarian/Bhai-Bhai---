"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function TaskParticipationButton({
  taskId,
  joined,
}: Readonly<{ taskId: string; joined: boolean }>) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function changeParticipation() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/v1/tasks/${taskId}/participation`, {
        method: joined ? "DELETE" : "POST",
      });
      const result = (await response.json()) as { message?: string; next?: string };
      if (!response.ok) {
        setError(result.message ?? "Participation could not be changed.");
        return;
      }
      router.push(result.next ?? `/tasks/${taskId}`);
      router.refresh();
    } catch {
      setError("Participation could not be changed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Button variant={joined ? "secondary" : "primary"} onClick={changeParticipation} disabled={loading}>
        {loading ? "Please wait…" : joined ? "Leave task" : "Join task"}
      </Button>
      {error ? <p role="alert" className="mt-2 text-sm text-red-800">{error}</p> : null}
    </div>
  );
}
