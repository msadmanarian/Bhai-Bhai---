import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth/api";
import { createBhaiBhaiServerClient } from "@/lib/supabase/server";
import { submissionSchema } from "@/lib/validations/submission";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ taskId: string }> },
) {
  const auth = await requireApiUser(request);
  if (auth.response) return auth.response;
  const { taskId } = await context.params;
  const parsed = submissionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Please check your evidence." }, { status: 422 });
  }

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { data, error } = await supabase.rpc("create_submission", {
      p_task_id: taskId,
      p_text_evidence: parsed.data.textEvidence ?? null,
    });
    if (error) {
      const message =
        error.message.includes("deadline") ? "The task deadline has passed."
        : error.message.includes("not accepting") ? "This task is not accepting submissions."
        : error.message.includes("active submission") ? "A submission is already pending."
        : error.message.includes("participation") ? "Active task participation is required."
        : "Submission could not be created.";
      return NextResponse.json({ message }, { status: 409 });
    }
    return NextResponse.json({ id: data, next: `/submissions/${data}` }, { status: 201 });
  } catch {
    return NextResponse.json({ message: "Supabase is not configured for this environment." }, { status: 503 });
  }
}
