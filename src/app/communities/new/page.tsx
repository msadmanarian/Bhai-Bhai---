import { PublicHeader } from "@/components/layout/public-header";
import { Card } from "@/components/ui/card";
import { CommunityForm } from "@/components/shared/community-form";

export default function NewCommunityPage() {
  return (
    <div className="min-h-screen bg-surface">
      <PublicHeader />
      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-emerald">Community</p>
        <h1 className="mt-2 text-3xl font-black text-ink">Create a community</h1>
        <Card className="mt-6 p-5 sm:p-7">
          <CommunityForm mode="create" />
        </Card>
      </main>
    </div>
  );
}
