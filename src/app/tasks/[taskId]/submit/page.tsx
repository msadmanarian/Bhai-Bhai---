import { notFound, redirect } from "next/navigation";
import { PublicHeader } from "@/components/layout/public-header";
import { Card } from "@/components/ui/card";
import { SubmissionForm } from "@/components/shared/submission-form";
import { createBhaiBhaiServerClient, getAuthenticatedUser } from "@/lib/supabase/server";

export default async function SubmitEvidencePage({
  params,
}: {
  params: Promise<{ taskId: string }>;
}) {
  const { taskId } = await params;
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");

  let task: {
    id: string;
    title: string;
    description: string;
    status: string;
  } | null = null;
  let participation: { status: string } | null = null;
  let activeSubmission: { id: string; status: string } | null = null;

  try {
    const supabase = await createBhaiBhaiServerClient();
    const taskResult = await supabase
      .from("tasks")
      .select("id,title,description,status")
      .eq("id", taskId)
      .maybeSingle();
    task = taskResult.data;

    if (task) {
      const [participationResult, submissionResult] = await Promise.all([
        supabase
          .from("task_participants")
          .select("status")
          .eq("task_id", taskId)
          .eq("user_id", user.id)
          .maybeSingle(),
        supabase
          .from("submissions")
          .select("id,status")
          .eq("task_id", taskId)
          .eq("user_id", user.id)
          .in("status", ["draft", "submitted"])
          .order("attempt_number", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);
      participation = participationResult.data;
      activeSubmission = submissionResult.data;
    }
  } catch {
    redirect("/dashboard");
  }

  if (!task) notFound();
  if (participation?.status !== "joined") redirect(`/tasks/${taskId}`);
  if (task.status !== "published") redirect(`/tasks/${taskId}`);
  if (activeSubmission) redirect(`/submissions/${activeSubmission.id}`);

  return (
    <div className="min-h-screen bg-surface">
      <PublicHeader />
      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-emerald">Evidence submission</p>
        <h1 className="mt-2 text-3xl font-black text-ink">{task.title}</h1>
        <p className="mt-3 text-sm leading-6 text-ink-muted">{task.description}</p>
        <Card className="mt-6 p-5 sm:p-7">
          <SubmissionForm taskId={task.id} />
        </Card>
      </main>
    </div>
  );
}
