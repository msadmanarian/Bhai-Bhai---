import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/layout/public-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MembershipButton } from "@/components/shared/membership-button";
import { createBhaiBhaiServerClient, getAuthenticatedUser } from "@/lib/supabase/server";

export default async function CommunityDetailPage({
  params,
}: {
  params: Promise<{ communityId: string }>;
}) {
  const { communityId } = await params;
  let community: {
    id: string;
    slug: string;
    name: string;
    description: string | null;
    created_by: string;
  } | null = null;
  let tasks: Array<{ id: string; title: string; description: string; status: string; capacity: number | null }> = [];
  let joined = false;
  let isAdmin = false;
  let memberCount = 0;

  try {
    const supabase = await createBhaiBhaiServerClient();
    const user = await getAuthenticatedUser();
    const { data } = await supabase
      .from("communities")
      .select("id,slug,name,description,created_by")
      .eq("id", communityId)
      .eq("status", "active")
      .maybeSingle();
    community = data;

    if (community) {
      const { count } = await supabase
        .from("community_members")
        .select("user_id", { count: "exact", head: true })
        .eq("community_id", communityId)
        .eq("status", "active");
      memberCount = count ?? 0;

      if (user) {
        const { data: membership } = await supabase
          .from("community_members")
          .select("status")
          .eq("community_id", communityId)
          .eq("user_id", user.id)
          .maybeSingle();
        joined = membership?.status === "active";

        const { data: role } = await supabase
          .from("community_member_roles")
          .select("role")
          .eq("community_id", communityId)
          .eq("user_id", user.id)
          .is("revoked_at", null)
          .maybeSingle();
        isAdmin = role?.role === "community_admin";

        if (joined) {
          const { data: taskData } = await supabase
            .from("tasks")
            .select("id,title,description,status,capacity")
            .eq("community_id", communityId)
            .in("status", ["draft", "published", "closed", "cancelled"])
            .order("created_at", { ascending: false })
            .limit(30);
          tasks = taskData ?? [];
        }
      }
    }
  } catch {
    community = null;
  }

  if (!community) notFound();

  return (
    <div className="min-h-screen bg-surface">
      <PublicHeader />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Card className="p-5 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <Badge>{memberCount} active members</Badge>
              <h1 className="mt-4 text-3xl font-black text-ink sm:text-4xl">{community.name}</h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-muted">
                {community.description || "No description provided."}
              </p>
            </div>
            <MembershipButton communityId={community.id} joined={joined} />
          </div>
          {isAdmin ? (
            <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
              <Link href={`/communities/${community.id}/edit`} className="inline-flex min-h-11 items-center rounded-radius-md border border-line px-4 text-sm font-bold text-ink">
                Manage community
              </Link>
              <Link href={`/communities/${community.id}/tasks/new`} className="inline-flex min-h-11 items-center rounded-radius-md bg-ink px-4 text-sm font-bold text-white">
                Create task
              </Link>
            </div>
          ) : null}
        </Card>

        <section className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-ink">Tasks</h2>
          </div>
          {!joined ? (
            <Card className="mt-4 p-6 text-sm text-ink-muted">
              Join this community to browse and join its tasks.
            </Card>
          ) : tasks.length === 0 ? (
            <Card className="mt-4 p-6 text-center text-sm text-ink-muted">
              No tasks have been created yet.
            </Card>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {tasks.map((task) => (
                <Link key={task.id} href={`/tasks/${task.id}`}>
                  <Card className="h-full p-5">
                    <Badge>{task.status}</Badge>
                    <h3 className="mt-3 text-lg font-black text-ink">{task.title}</h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-ink-muted">{task.description}</p>
                    {task.capacity ? <p className="mt-3 text-xs font-bold text-ink-muted">Capacity: {task.capacity}</p> : null}
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
