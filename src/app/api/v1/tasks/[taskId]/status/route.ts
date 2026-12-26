import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiUser } from "@/lib/auth/api";
import { createBhaiBhaiServerClient } from "@/lib/supabase/server";

const statusSchema = z.object({
  status: z.enum(["published", "closed", "cancelled"]),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ taskId: string }> },
) {
  const auth = await requireApiUser(request);
  if (auth.response) return auth.response;
  const { taskId } = await context.params;
  const parsed = statusSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Unsupported task status." }, { status: 422 });
  }

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { error } = await supabase.rpc("set_task_status", {
      p_task_id: taskId,
      p_status: parsed.data.status,
    });
    if (error) {
      return NextResponse.json({ message: "Task status could not be changed." }, { status: 403 });
    }
    return NextResponse.json({ message: "Task status updated.", next: `/tasks/${taskId}` });
  } catch {
    return NextResponse.json({ message: "Supabase is not configured for this environment." }, { status: 503 });
  }
}
