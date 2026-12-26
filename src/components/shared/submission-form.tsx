"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createBhaiBhaiBrowserClient } from "@/lib/supabase/client";
import { useLanguage } from "@/i18n/language-provider";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxBytes = 10 * 1024 * 1024;

export function SubmissionForm({ taskId }: Readonly<{ taskId: string }>) {
  const router = useRouter();
  const { dictionary } = useLanguage();
  const [textEvidence, setTextEvidence] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function selectFiles(event: ChangeEvent<HTMLInputElement>) {
    setError("");
    const selected = Array.from(event.target.files ?? []);
    if (selected.length > 3) {
      setError("You can upload at most 3 images.");
      event.target.value = "";
      return;
    }
    const invalid = selected.find((file) => !allowedTypes.has(file.type) || file.size < 1 || file.size > maxBytes);
    if (invalid) {
      setError("Only JPEG, PNG, or WebP images up to 10 MB are accepted.");
      event.target.value = "";
      return;
    }
    setFiles(selected);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setProgress("");

    if (!textEvidence.trim() && files.length === 0) {
      setError("Add written evidence or at least one image.");
      return;
    }

    setLoading(true);
    try {
      const createResponse = await fetch(`/api/v1/tasks/${taskId}/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ textEvidence: textEvidence.trim() || null }),
      });
      const createResult = (await createResponse.json()) as { id?: string; message?: string };
      if (!createResponse.ok || !createResult.id) {
        setError(createResult.message ?? "Submission could not be created.");
        return;
      }

      const submissionId = createResult.id;
      if (files.length > 0) {
        const supabase = createBhaiBhaiBrowserClient();
        for (let index = 0; index < files.length; index += 1) {
          const file = files[index];
          setProgress(`Preparing image ${index + 1} of ${files.length}…`);
          const attachmentResponse = await fetch(
            `/api/v1/submissions/${submissionId}/attachments`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                mediaType: file.type,
                byteSize: file.size,
                fileName: file.name,
              }),
            },
          );
          const authorization = (await attachmentResponse.json()) as {
            attachmentId?: string;
            path?: string;
            token?: string;
            message?: string;
          };
          if (!attachmentResponse.ok || !authorization.attachmentId || !authorization.path || !authorization.token) {
            setError(authorization.message ?? "Upload authorization failed.");
            return;
          }

          setProgress(`Uploading image ${index + 1} of ${files.length}…`);
          const { error: uploadError } = await supabase.storage
            .from("submission-evidence")
            .uploadToSignedUrl(authorization.path, authorization.token, file, {
              contentType: file.type,
              upsert: false,
            });
          if (uploadError) {
            setError("An image upload failed or was interrupted. Please try again.");
            return;
          }

          const readyResponse = await fetch(
            `/api/v1/submissions/${submissionId}/attachments/${authorization.attachmentId}/ready`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ path: authorization.path }),
            },
          );
          if (!readyResponse.ok) {
            setError("The upload could not be confirmed. Please try again.");
            return;
          }
        }
      }

      setProgress("Finalizing submission…");
      const submitResponse = await fetch(`/api/v1/submissions/${submissionId}/submit`, {
        method: "POST",
      });
      const submitResult = (await submitResponse.json()) as { message?: string; next?: string };
      if (!submitResponse.ok) {
        setError(submitResult.message ?? "Submission could not be finalized.");
        return;
      }

      router.push(submitResult.next ?? "/dashboard/submissions");
      router.refresh();
    } catch {
      setError("Submission could not be completed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block text-sm font-bold text-ink">
        {dictionary.submissions.writtenLabel}
        <textarea
          name="textEvidence"
          value={textEvidence}
          onChange={(event) => setTextEvidence(event.target.value)}
          maxLength={10000}
          rows={7}
          placeholder="Describe what you completed and include anything the reviewer should know."
          className="mt-2 w-full resize-y rounded-radius-md border border-line bg-white px-3.5 py-3 text-base text-ink outline-none focus:border-emerald focus:ring-3 focus:ring-mint"
        />
      </label>

      <label className="block text-sm font-bold text-ink">
        {dictionary.submissions.imageLabel}
        <span className="mt-2 flex min-h-28 flex-col items-center justify-center rounded-radius-md border border-dashed border-line bg-surface px-4 text-center">
          <Upload aria-hidden="true" className="size-5 text-emerald" />
          <span className="mt-2 text-sm text-ink-muted">
            Choose up to 3 JPEG, PNG, or WebP images (10 MB each).
          </span>
          <input
            name="files"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={selectFiles}
            className="mt-3 block max-w-full text-xs text-ink-muted file:mr-3 file:min-h-10 file:rounded-radius-md file:border-0 file:bg-ink file:px-4 file:text-sm file:font-bold file:text-white"
          />
        </span>
      </label>

      {files.length > 0 ? (
        <p className="text-xs font-bold text-ink-muted">{files.length} image{files.length === 1 ? "" : "s"} selected</p>
      ) : null}
      {progress ? <p role="status" className="text-sm font-bold text-emerald">{progress}</p> : null}
      {error ? <p role="alert" className="rounded-radius-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">{error}</p> : null}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Submitting…" : dictionary.submissions.submitLabel}
      </Button>
    </form>
  );
}
