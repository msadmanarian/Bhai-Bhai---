"use client";

import { useState } from "react";
import { Download } from "lucide-react";

export function EvidenceDownloadButton({
  submissionId,
  attachmentId,
}: Readonly<{ submissionId: string; attachmentId: string }>) {
  const [loading, setLoading] = useState(false);

  async function openEvidence() {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/v1/submissions/${submissionId}/download/${attachmentId}`,
        { method: "POST" },
      );
      const result = (await response.json()) as { signedUrl?: string };
      if (response.ok && result.signedUrl) {
        window.open(result.signedUrl, "_blank", "noopener,noreferrer");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={openEvidence}
      disabled={loading}
      className="inline-flex min-h-10 items-center gap-2 rounded-radius-md border border-line px-3 text-xs font-bold text-ink"
    >
      <Download aria-hidden="true" className="size-4" />
      {loading ? "Opening…" : "View"}
    </button>
  );
}
