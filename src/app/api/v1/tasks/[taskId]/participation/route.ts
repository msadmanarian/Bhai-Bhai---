import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth/api";
import { createBhaiBhaiServerClient } from "@/lib/supabase/server";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ taskId: string }> },
) {
  const auth = await requireApiUser(request);
  if (auth.response) return auth.response;
  const { taskId } = await context.params;

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { error } = await supabase.rpc("join_task", { p_task_id: taskId });
    if (error) {
      const message =
        error.message.includes("full") ? "This task is full."
        : error.message.includes("deadline") ? "The task deadline has passed."
        : error.message.includes("not available") ? "This task is not available."
        : error.message.includes("membership") ? "Active community membership is required."
        : "Participation could not be changed.";
      return NextResponse.json({ message }, { status: 409 });
    }
    return NextResponse.json({ message: "Joined task.", next: `/tasks/${taskId}` });
  } catch {
    return NextResponse.json({ message: "Supabase is not configured for this environment." }, { status: 503 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ taskId: string }> },
) {
  const auth = await requireApiUser(request);
  if (auth.response) return auth.response;
  const { taskId } = await context.params;

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { error } = await supabase.rpc("leave_task", { p_task_id: taskId });
    if (error) {
      return NextResponse.json({ message: "Participation could not be changed." }, { status: 409 });
    }
    return NextResponse.json({ message: "Left task.", next: "/dashboard/tasks" });
  } catch {
    return NextResponse.json({ message: "Supabase is not configured for this environment." }, { status: 503 });
  }
}
