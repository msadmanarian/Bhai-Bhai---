import Link from "next/link";
import { PublicHeader } from "@/components/layout/public-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createBhaiBhaiServerClient } from "@/lib/supabase/server";

export default async function CommunitiesPage() {
  let communities: Array<{
    id: string;
    slug: string;
    name: string;
    description: string | null;
    status: string;
  }> = [];

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { data } = await supabase
      .from("communities")
      .select("id,slug,name,description,status")
      .eq("status", "active")
      .eq("visibility", "public")
      .order("created_at", { ascending: false })
      .limit(30);
    communities = data ?? [];
  } catch {
    communities = [];
  }

  return (
    <div className="min-h-screen bg-surface">
      <PublicHeader />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-emerald">Communities</p>
            <h1 className="mt-2 text-3xl font-black text-ink sm:text-4xl">Discover your community</h1>
          </div>
          <Link
            href="/communities/new"
            className="inline-flex min-h-11 items-center justify-center rounded-radius-md bg-ink px-4 text-sm font-bold text-white"
          >
            Create community
          </Link>
        </div>

        {communities.length === 0 ? (
          <Card className="mt-8 p-8 text-center">
            <h2 className="text-lg font-black text-ink">No communities are available</h2>
            <p className="mt-2 text-sm text-ink-muted">Create the first community or check your Supabase configuration.</p>
          </Card>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {communities.map((community) => (
              <Link key={community.id} href={`/communities/${community.id}`} className="rounded-radius-lg focus-visible:outline-2 focus-visible:outline-emerald">
                <Card className="h-full p-5 transition-shadow hover:shadow-card">
                  <Badge>Open community</Badge>
                  <h2 className="mt-4 text-lg font-black text-ink">{community.name}</h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-ink-muted">
                    {community.description || "No description provided."}
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
