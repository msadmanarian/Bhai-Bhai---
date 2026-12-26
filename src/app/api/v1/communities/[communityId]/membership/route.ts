import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth/api";
import { createBhaiBhaiServerClient } from "@/lib/supabase/server";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ communityId: string }> },
) {
  const auth = await requireApiUser(request);
  if (auth.response) return auth.response;
  const { communityId } = await context.params;

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { error } = await supabase.rpc("join_community", { p_community_id: communityId });
    if (error) return NextResponse.json({ message: "You could not join this community." }, { status: 409 });
    return NextResponse.json({ message: "Joined community.", next: `/communities/${communityId}` });
  } catch {
    return NextResponse.json({ message: "Supabase is not configured for this environment." }, { status: 503 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ communityId: string }> },
) {
  const auth = await requireApiUser(request);
  if (auth.response) return auth.response;
  const { communityId } = await context.params;

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { error } = await supabase.rpc("leave_community", { p_community_id: communityId });
    if (error) return NextResponse.json({ message: "You could not leave this community." }, { status: 409 });
    return NextResponse.json({ message: "Left community.", next: "/dashboard/communities" });
  } catch {
    return NextResponse.json({ message: "Supabase is not configured for this environment." }, { status: 503 });
  }
}
