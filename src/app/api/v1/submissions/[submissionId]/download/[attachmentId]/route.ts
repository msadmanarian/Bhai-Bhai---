import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth/api";
import { createBhaiBhaiServerClient } from "@/lib/supabase/server";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ submissionId: string; attachmentId: string }> },
) {
  const auth = await requireApiUser(request);
  if (auth.response) return auth.response;
  const { submissionId, attachmentId } = await context.params;

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { data: submission } = await supabase
      .from("submissions")
      .select("id,user_id")
      .eq("id", submissionId)
      .maybeSingle();
    if (!submission || submission.user_id !== auth.user.id) {
      return NextResponse.json({ message: "Evidence is not available." }, { status: 404 });
    }

    const { data: attachment } = await supabase
      .from("submission_attachments")
      .select("id,storage_path,status")
      .eq("id", attachmentId)
      .eq("submission_id", submissionId)
      .maybeSingle();
    if (!attachment || attachment.status === "deleted") {
      return NextResponse.json({ message: "Evidence is not available." }, { status: 404 });
    }

    const { data, error } = await supabase.storage
      .from("submission-evidence")
      .createSignedUrl(attachment.storage_path, 300);
    if (error || !data?.signedUrl) {
      return NextResponse.json({ message: "Evidence could not be opened." }, { status: 503 });
    }
    return NextResponse.json({ signedUrl: data.signedUrl, expiresIn: 300 });
  } catch {
    return NextResponse.json({ message: "Supabase is not configured for this environment." }, { status: 503 });
  }
}
