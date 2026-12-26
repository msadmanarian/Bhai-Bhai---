import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth/api";
import { createBhaiBhaiServerClient } from "@/lib/supabase/server";
import { taskSchema } from "@/lib/validations/task";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ communityId: string }> },
) {
  const auth = await requireApiUser(request);
  if (auth.response) return auth.response;
  const { communityId } = await context.params;

  const parsed = taskSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? "Please check task details." },
      { status: 422 },
    );
  }

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { data, error } = await supabase.rpc("create_task", {
      p_community_id: communityId,
      p_title: parsed.data.title,
      p_description: parsed.data.description,
      p_capacity: parsed.data.capacity,
      p_starts_at: parsed.data.startsAt?.toISOString() ?? null,
      p_ends_at: parsed.data.endsAt?.toISOString() ?? null,
    });
    if (error) {
      return NextResponse.json({ message: "Task could not be created." }, { status: 403 });
    }
    return NextResponse.json({ id: data, next: `/tasks/${data}` }, { status: 201 });
  } catch {
    return NextResponse.json({ message: "Supabase is not configured for this environment." }, { status: 503 });
  }
}
