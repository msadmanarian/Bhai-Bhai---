import Link from "next/link";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createBhaiBhaiServerClient, getAuthenticatedUser } from "@/lib/supabase/server";

export default async function MyCommunitiesPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");

  let memberships: Array<{
    community_id: string;
    status: string;
    communities: { id: string; name: string; description: string | null } | null;
  }> = [];

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { data: rows } = await supabase
      .from("community_members")
      .select("community_id,status")
      .eq("user_id", user.id)
      .in("status", ["active", "left", "suspended"])
      .order("joined_at", { ascending: false });
    const ids = (rows ?? []).map((row) => row.community_id as string);
    if (ids.length > 0) {
      const { data: communities } = await supabase
        .from("communities")
        .select("id,name,description")
        .in("id", ids);
      const communityMap = new Map(
        (communities ?? []).map((community) => [community.id as string, {
          id: community.id as string,
          name: community.name as string,
          description: (community.description as string | null) ?? null,
        }]),
      );
      memberships = (rows ?? []).map((row) => ({
        community_id: row.community_id as string,
        status: row.status as string,
        communities: communityMap.get(row.community_id as string) ?? null,
      }));
    }
  } catch {
    memberships = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-emerald">Dashboard</p>
          <h1 className="mt-2 text-3xl font-black text-ink">My communities</h1>
        </div>
        <Link href="/communities/new" className="inline-flex min-h-11 items-center rounded-radius-md bg-ink px-4 text-sm font-bold text-white">
          Create
        </Link>
      </div>

      {memberships.length === 0 ? (
        <Card className="mt-8 p-8 text-center">
          <h2 className="text-lg font-black text-ink">No communities yet</h2>
          <p className="mt-2 text-sm text-ink-muted">Discover an open community or create your own.</p>
          <Link href="/communities" className="mt-5 inline-flex min-h-11 items-center rounded-radius-md border border-line px-4 text-sm font-bold text-ink">
            Discover communities
          </Link>
        </Card>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {memberships.map((membership) =>
            membership.communities ? (
              <Link key={membership.community_id} href={`/communities/${membership.community_id}`}>
                <Card className="h-full p-5">
                  <Badge>{membership.status}</Badge>
                  <h2 className="mt-3 text-lg font-black text-ink">{membership.communities.name}</h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-ink-muted">
                    {membership.communities.description || "No description provided."}
                  </p>
                </Card>
              </Link>
            ) : null,
          )}
        </div>
      )}
    </div>
  );
}
