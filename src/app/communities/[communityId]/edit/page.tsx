import { notFound, redirect } from "next/navigation";
import { PublicHeader } from "@/components/layout/public-header";
import { Card } from "@/components/ui/card";
import { CommunityForm } from "@/components/shared/community-form";
import { createBhaiBhaiServerClient, getAuthenticatedUser } from "@/lib/supabase/server";

export default async function EditCommunityPage({
  params,
}: {
  params: Promise<{ communityId: string }>;
}) {
  const { communityId } = await params;
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");

  let community: { id: string; name: string; description: string | null } | null = null;
  let role: { role: string } | null = null;
  try {
    const supabase = await createBhaiBhaiServerClient();
    const [communityResult, roleResult] = await Promise.all([
      supabase
        .from("communities")
        .select("id,name,description")
        .eq("id", communityId)
        .maybeSingle(),
      supabase
        .from("community_member_roles")
        .select("role")
        .eq("community_id", communityId)
        .eq("user_id", user.id)
        .is("revoked_at", null)
        .maybeSingle(),
    ]);
    community = communityResult.data;
    role = roleResult.data;
  } catch {
    redirect("/login");
  }

  if (!community) notFound();
  if (role?.role !== "community_admin") redirect(`/communities/${communityId}`);

  return (
    <div className="min-h-screen bg-surface">
      <PublicHeader />
      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-emerald">Community management</p>
        <h1 className="mt-2 text-3xl font-black text-ink">Edit community</h1>
        <Card className="mt-6 p-5 sm:p-7">
          <CommunityForm
            mode="edit"
            communityId={community.id}
            name={community.name}
            description={community.description}
          />
        </Card>
      </main>
    </div>
  );
}
