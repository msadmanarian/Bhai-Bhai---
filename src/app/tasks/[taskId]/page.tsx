import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PublicHeader } from "@/components/layout/public-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { TaskParticipationButton } from "@/components/shared/task-action-button";
import { TaskStatusActions } from "@/components/shared/task-status-actions";
import { createBhaiBhaiServerClient, getAuthenticatedUser } from "@/lib/supabase/server";

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ taskId: string }>;
}) {
  const { taskId } = await params;
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");

  let task: {
    id: string;
    community_id: string;
    created_by: string;
    title: string;
    description: string;
    status: string;
    capacity: number | null;
    starts_at: string | null;
    ends_at: string | null;
  } | null = null;
  let participation: { status: string } | null = null;
  let role: { role: string } | null = null;
  try {
    const supabase = await createBhaiBhaiServerClient();
    const taskResult = await supabase
      .from("tasks")
      .select("id,community_id,created_by,title,description,status,capacity,starts_at,ends_at")
      .eq("id", taskId)
      .maybeSingle();
    task = taskResult.data;
    if (task) {
      const [participationResult, roleResult] = await Promise.all([
      supabase
        .from("task_participants")
        .select("status")
        .eq("task_id", taskId)
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("community_member_roles")
        .select("role")
        .eq("community_id", task.community_id)
        .eq("user_id", user.id)
        .is("revoked_at", null)
        .maybeSingle(),
    ]);
      participation = participationResult.data;
      role = roleResult.data;
    }
  } catch {
    redirect("/dashboard");
  }

  if (!task) notFound();

  const joined = participation?.status === "joined";
  const withdrawn = participation?.status === "withdrawn";
  const canManage = task.created_by === user.id || role?.role === "community_admin";
  return (
    <div className="min-h-screen bg-surface">
      <PublicHeader />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <Card className="p-5 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <Badge>{task.status}</Badge>
              <h1 className="mt-4 text-3xl font-black text-ink sm:text-4xl">{task.title}</h1>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-ink-muted">{task.description}</p>
            </div>
            {task.status === "published" && !canManage ? (
              withdrawn ? (
                <p className="rounded-radius-md border border-line bg-surface px-4 py-3 text-sm text-ink-muted">
                  You left this task.
                </p>
              ) : (
                <div className="flex flex-col items-stretch gap-2">
                  <TaskParticipationButton taskId={task.id} joined={joined} />
                  {joined ? (
                    <Link
                      href={`/tasks/${task.id}/submit`}
                      className="inline-flex min-h-11 items-center justify-center rounded-radius-md border border-line px-4 text-sm font-bold text-ink"
                    >
                      Submit evidence
                    </Link>
                  ) : null}
                </div>
              )
            ) : null}
          </div>

          <dl className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-black uppercase tracking-[0.12em] text-ink-faint">Participants</dt>
              <dd className="mt-1 text-sm font-bold text-ink">{task.capacity ? `${task.capacity} maximum` : "Unlimited"}</dd>
            </div>
            <div>
              <dt className="text-xs font-black uppercase tracking-[0.12em] text-ink-faint">Starts</dt>
              <dd className="mt-1 text-sm font-bold text-ink">{task.starts_at ? new Date(task.starts_at).toLocaleString() : "Any time"}</dd>
            </div>
            <div>
              <dt className="text-xs font-black uppercase tracking-[0.12em] text-ink-faint">Deadline</dt>
              <dd className="mt-1 text-sm font-bold text-ink">{task.ends_at ? new Date(task.ends_at).toLocaleString() : "No deadline"}</dd>
            </div>
          </dl>

          {canManage ? (
            <div className="mt-6 border-t border-line pt-5">
              <div className="flex flex-wrap gap-2">
                {task.status === "draft" || task.status === "published" ? (
                  <Link href={`/tasks/${task.id}/edit`} className="inline-flex min-h-11 items-center rounded-radius-md border border-line px-4 text-sm font-bold text-ink">
                    Edit task
                  </Link>
                ) : null}
              </div>
              <div className="mt-3"><TaskStatusActions taskId={task.id} status={task.status} /></div>
            </div>
          ) : null}
        </Card>
      </main>
    </div>
  );
}
