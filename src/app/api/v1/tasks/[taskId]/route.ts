import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth/api";
import { createBhaiBhaiServerClient } from "@/lib/supabase/server";
import { taskSchema } from "@/lib/validations/task";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ taskId: string }> },
) {
  const auth = await requireApiUser(request);
  if (auth.response) return auth.response;
  const { taskId } = await context.params;

  const parsed = taskSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? "Please check task details." },
      { status: 422 },
    );
  }

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { error } = await supabase.rpc("update_task", {
      p_task_id: taskId,
      p_title: parsed.data.title,
      p_description: parsed.data.description,
      p_capacity: parsed.data.capacity,
      p_starts_at: parsed.data.startsAt?.toISOString() ?? null,
      p_ends_at: parsed.data.endsAt?.toISOString() ?? null,
    });
    if (error) {
      return NextResponse.json({ message: "Task could not be updated." }, { status: 403 });
    }
    return NextResponse.json({ message: "Task updated.", next: `/tasks/${taskId}` });
  } catch {
    return NextResponse.json({ message: "Supabase is not configured for this environment." }, { status: 503 });
  }
}
