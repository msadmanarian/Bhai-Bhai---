import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth/api";
import { createBhaiBhaiServerClient } from "@/lib/supabase/server";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ submissionId: string }> },
) {
  const auth = await requireApiUser(request);
  if (auth.response) return auth.response;
  const { submissionId } = await context.params;

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { error } = await supabase.rpc("submit_submission", {
      p_submission_id: submissionId,
    });
    if (error) {
      const message =
        error.message.includes("deadline") ? "The task deadline has passed."
        : error.message.includes("Written evidence") ? "Add written evidence or an uploaded image."
        : error.message.includes("ownership") ? "This submission cannot be changed."
        : error.message.includes("pending") ? "This submission is no longer pending."
        : "Submission could not be finalized.";
      return NextResponse.json({ message }, { status: 409 });
    }
    return NextResponse.json({ message: "Submission sent for review.", next: "/dashboard/submissions" });
  } catch {
    return NextResponse.json({ message: "Supabase is not configured for this environment." }, { status: 503 });
  }
}
