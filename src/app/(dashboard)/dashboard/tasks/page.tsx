import Link from "next/link";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createBhaiBhaiServerClient, getAuthenticatedUser } from "@/lib/supabase/server";

export default async function MyTasksPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");

  let participants: Array<{
    task_id: string;
    status: string;
    tasks: { id: string; title: string; status: string; capacity: number | null } | null;
  }> = [];

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { data: rows } = await supabase
      .from("task_participants")
      .select("task_id,status")
      .eq("user_id", user.id)
      .order("joined_at", { ascending: false });
    const ids = (rows ?? []).map((row) => row.task_id as string);
    if (ids.length > 0) {
      const { data: tasks } = await supabase
        .from("tasks")
        .select("id,title,status,capacity")
        .in("id", ids);
      const taskMap = new Map(
        (tasks ?? []).map((task) => [task.id as string, {
          id: task.id as string,
          title: task.title as string,
          status: task.status as string,
          capacity: (task.capacity as number | null) ?? null,
        }]),
      );
      participants = (rows ?? []).map((row) => ({
        task_id: row.task_id as string,
        status: row.status as string,
        tasks: taskMap.get(row.task_id as string) ?? null,
      }));
    }
  } catch {
    participants = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.16em] text-emerald">Dashboard</p>
        <h1 className="mt-2 text-3xl font-black text-ink">My tasks</h1>
      </div>

      {participants.length === 0 ? (
        <Card className="mt-8 p-8 text-center">
          <h2 className="text-lg font-black text-ink">No joined tasks</h2>
          <p className="mt-2 text-sm text-ink-muted">Join a published task from a community you belong to.</p>
          <Link href="/communities" className="mt-5 inline-flex min-h-11 items-center rounded-radius-md border border-line px-4 text-sm font-bold text-ink">
            Discover communities
          </Link>
        </Card>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {participants.map((participant) =>
            participant.tasks ? (
              <Link key={participant.task_id} href={`/tasks/${participant.task_id}`}>
                <Card className="h-full p-5">
                  <div className="flex flex-wrap gap-2">
                    <Badge>{participant.status}</Badge>
                    <Badge>{participant.tasks.status}</Badge>
                  </div>
                  <h2 className="mt-3 text-lg font-black text-ink">{participant.tasks.title}</h2>
                  {participant.tasks.capacity ? (
                    <p className="mt-2 text-xs font-bold text-ink-muted">Capacity: {participant.tasks.capacity}</p>
                  ) : null}
                </Card>
              </Link>
            ) : null,
          )}
        </div>
      )}
    </div>
  );
}
