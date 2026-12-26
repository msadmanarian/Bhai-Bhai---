import { notFound, redirect } from "next/navigation";
import { PublicHeader } from "@/components/layout/public-header";
import { Card } from "@/components/ui/card";
import { TaskForm } from "@/components/shared/task-form";
import { createBhaiBhaiServerClient, getAuthenticatedUser } from "@/lib/supabase/server";

export default async function EditTaskPage({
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
      const roleResult = await supabase
      .from("community_member_roles")
      .select("role")
      .eq("community_id", task.community_id)
      .eq("user_id", user.id)
      .is("revoked_at", null)
      .maybeSingle();
      role = roleResult.data;
    }
  } catch {
    redirect("/dashboard");
  }

  if (!task) notFound();
  if (task.status !== "draft" && task.status !== "published") redirect(`/tasks/${taskId}`);
  if (task.created_by !== user.id && role?.role !== "community_admin") {
    redirect(`/tasks/${taskId}`);
  }

  return (
    <div className="min-h-screen bg-surface">
      <PublicHeader />
      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-emerald">Task management</p>
        <h1 className="mt-2 text-3xl font-black text-ink">Edit task</h1>
        <Card className="mt-6 p-5 sm:p-7">
          <TaskForm
            mode="edit"
            taskId={task.id}
            title={task.title}
            description={task.description}
            capacity={task.capacity}
            startsAt={task.starts_at}
            endsAt={task.ends_at}
          />
        </Card>
      </main>
    </div>
  );
}
