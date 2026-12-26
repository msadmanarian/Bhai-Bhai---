import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { PublicHeader } from "@/components/layout/public-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EvidenceDownloadButton } from "@/components/shared/evidence-download-button";
import { createBhaiBhaiServerClient, getAuthenticatedUser } from "@/lib/supabase/server";

export default async function SubmissionDetailPage({
  params,
}: {
  params: Promise<{ submissionId: string }>;
}) {
  const { submissionId } = await params;
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");

  let submission: {
    id: string;
    task_id: string;
    attempt_number: number;
    status: string;
    text_evidence: string | null;
    submitted_at: string | null;
  } | null = null;
  let task: { id: string; title: string } | null = null;
  let attachments: Array<{
    id: string;
    media_type: string;
    byte_size: number;
    status: string;
  }> = [];
  let review: { decision: string; reason: string; created_at: string } | null = null;

  try {
    const supabase = await createBhaiBhaiServerClient();
    const submissionResult = await supabase
      .from("submissions")
      .select("id,task_id,attempt_number,status,text_evidence,submitted_at")
      .eq("id", submissionId)
      .maybeSingle();
    submission = submissionResult.data;

    if (submission) {
      if (submission.status !== "draft" && submission.status !== "submitted"
        && submission.status !== "changes_requested"
        && submission.status !== "approved"
        && submission.status !== "rejected"
        && submission.status !== "withdrawn") {
        redirect("/dashboard/submissions");
      }

      const [taskResult, attachmentResult, reviewResult] = await Promise.all([
        supabase.from("tasks").select("id,title").eq("id", submission.task_id).maybeSingle(),
        supabase
          .from("submission_attachments")
          .select("id,media_type,byte_size,status")
          .eq("submission_id", submission.id)
          .neq("status", "deleted"),
        supabase
          .from("reviews")
          .select("decision,reason,created_at")
          .eq("submission_id", submission.id)
          .maybeSingle(),
      ]);
      task = taskResult.data;
      attachments = attachmentResult.data ?? [];
      review = reviewResult.data;
    }
  } catch {
    redirect("/dashboard/submissions");
  }

  if (!submission) notFound();

  return (
    <div className="min-h-screen bg-surface">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Card className="p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-emerald">
                Attempt {submission.attempt_number}
              </p>
              <h1 className="mt-2 text-3xl font-black text-ink">
                {task?.title ?? "Submission"}
              </h1>
            </div>
            <Badge>{submission.status}</Badge>
          </div>

          {submission.submitted_at ? (
            <p className="mt-4 text-sm text-ink-muted">
              Submitted {new Date(submission.submitted_at).toLocaleString()}
            </p>
          ) : (
            <p className="mt-4 text-sm text-ink-muted">Draft submission</p>
          )}

          {submission.text_evidence ? (
            <div className="mt-6 border-t border-line pt-5">
              <h2 className="text-sm font-black text-ink">Written evidence</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-ink-muted">
                {submission.text_evidence}
              </p>
            </div>
          ) : null}

          {attachments.length > 0 ? (
            <div className="mt-6 border-t border-line pt-5">
              <h2 className="text-sm font-black text-ink">Image evidence</h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {attachments.map((attachment) => (
                  <div key={attachment.id} className="flex items-center justify-between rounded-radius-md border border-line px-3 py-3">
                    <div>
                      <p className="text-sm font-bold text-ink">{attachment.media_type.replace("image/", "").toUpperCase()}</p>
                      <p className="text-xs text-ink-muted">{Math.ceil(attachment.byte_size / 1024)} KB · {attachment.status}</p>
                    </div>
                    {attachment.status === "ready" ? (
                      <EvidenceDownloadButton submissionId={submission.id} attachmentId={attachment.id} />
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {review ? (
            <div className="mt-6 border-t border-line pt-5">
              <h2 className="text-sm font-black text-ink">Reviewer feedback</h2>
              <Badge className="mt-3">{review.decision}</Badge>
              <p className="mt-3 text-sm leading-7 text-ink-muted">{review.reason}</p>
            </div>
          ) : null}

          {submission.status === "changes_requested" ? (
            <Link
              href={`/tasks/${submission.task_id}/submit`}
              className="mt-6 inline-flex min-h-11 items-center rounded-radius-md bg-ink px-4 text-sm font-bold text-white"
            >
              Submit again
            </Link>
          ) : null}
        </Card>
      </main>
    </div>
  );
}
