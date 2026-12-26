import Link from "next/link";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createBhaiBhaiServerClient, getAuthenticatedUser } from "@/lib/supabase/server";

export default async function SubmissionHistoryPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");

  let submissions: Array<{
    id: string;
    task_id: string;
    attempt_number: number;
    status: string;
    text_evidence: string | null;
    submitted_at: string | null;
  }> = [];
  let taskTitles = new Map<string, string>();

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { data: rows } = await supabase
      .from("submissions")
      .select("id,task_id,attempt_number,status,text_evidence,submitted_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    submissions = rows ?? [];

    const taskIds = Array.from(new Set(submissions.map((submission) => submission.task_id)));
    if (taskIds.length > 0) {
      const { data: tasks } = await supabase
        .from("tasks")
        .select("id,title")
        .in("id", taskIds);
      taskTitles = new Map((tasks ?? []).map((task) => [task.id as string, task.title as string]));
    }
  } catch {
    submissions = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <p className="text-xs font-black uppercase tracking-[0.16em] text-emerald">Dashboard</p>
      <h1 className="mt-2 text-3xl font-black text-ink">My submissions</h1>

      {submissions.length === 0 ? (
        <Card className="mt-8 p-8 text-center">
          <h2 className="text-lg font-black text-ink">No submission attempts yet</h2>
          <p className="mt-2 text-sm text-ink-muted">Join a task and submit written or image evidence when you are ready.</p>
          <Link href="/dashboard/tasks" className="mt-5 inline-flex min-h-11 items-center rounded-radius-md border border-line px-4 text-sm font-bold text-ink">
            View my tasks
          </Link>
        </Card>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {submissions.map((submission) => (
            <Link key={submission.id} href={`/submissions/${submission.id}`}>
              <Card className="h-full p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-ink-faint">Attempt {submission.attempt_number}</p>
                    <h2 className="mt-1 text-lg font-black text-ink">
                      {taskTitles.get(submission.task_id) ?? "Task submission"}
                    </h2>
                  </div>
                  <Badge>{submission.status}</Badge>
                </div>
                {submission.text_evidence ? (
                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-ink-muted">{submission.text_evidence}</p>
                ) : (
                  <p className="mt-3 text-sm text-ink-muted">Image evidence submission</p>
                )}
                <p className="mt-3 text-xs text-ink-faint">
                  {submission.submitted_at
                    ? `Submitted ${new Date(submission.submitted_at).toLocaleString()}`
                    : "Draft"}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
