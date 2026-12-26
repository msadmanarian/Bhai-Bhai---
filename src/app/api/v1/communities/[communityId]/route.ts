import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth/api";
import { createBhaiBhaiServerClient } from "@/lib/supabase/server";
import { updateCommunitySchema } from "@/lib/validations/community";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ communityId: string }> },
) {
  const auth = await requireApiUser(request);
  if (auth.response) return auth.response;
  const { communityId } = await context.params;

  const parsed = updateCommunitySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? "Please check community details." },
      { status: 422 },
    );
  }

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { error } = await supabase.rpc("update_community", {
      p_community_id: communityId,
      p_name: parsed.data.name,
      p_description: parsed.data.description ?? null,
    });
    if (error) {
      return NextResponse.json({ message: "Community could not be updated." }, { status: 403 });
    }
    return NextResponse.json({ message: "Community updated.", next: `/communities/${communityId}` });
  } catch {
    return NextResponse.json({ message: "Supabase is not configured for this environment." }, { status: 503 });
  }
}
