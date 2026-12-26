"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function MembershipButton({
  communityId,
  joined,
}: Readonly<{ communityId: string; joined: boolean }>) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function changeMembership() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/v1/communities/${communityId}/membership`, {
        method: joined ? "DELETE" : "POST",
      });
      const result = (await response.json()) as { message?: string; next?: string };
      if (!response.ok) {
        setError(result.message ?? "Membership could not be changed.");
        return;
      }
      router.push(result.next ?? `/communities/${communityId}`);
      router.refresh();
    } catch {
      setError("Membership could not be changed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Button variant={joined ? "secondary" : "primary"} onClick={changeMembership} disabled={loading}>
        {loading ? "Please wait…" : joined ? "Leave community" : "Join community"}
      </Button>
      {error ? <p role="alert" className="mt-2 text-sm text-red-800">{error}</p> : null}
    </div>
  );
}
