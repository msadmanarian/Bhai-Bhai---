import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth/api";
import { createBhaiBhaiServerClient } from "@/lib/supabase/server";
import { attachmentSchema } from "@/lib/validations/submission";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ submissionId: string }> },
) {
  const auth = await requireApiUser(request);
  if (auth.response) return auth.response;
  const { submissionId } = await context.params;
  const parsed = attachmentSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Only JPEG, PNG, or WebP images up to 10 MB are accepted." }, { status: 422 });
  }

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { data, error } = await supabase.rpc("create_submission_attachment", {
      p_submission_id: submissionId,
      p_media_type: parsed.data.mediaType,
      p_byte_size: parsed.data.byteSize,
    });
    if (error || !data?.[0]) {
      const message =
        error?.message.includes("limit") ? "Attachment limit reached."
        : error?.message.includes("ownership") ? "This submission cannot be changed."
        : "Attachment could not be prepared.";
      return NextResponse.json({ message }, { status: 409 });
    }

    const attachment = data[0] as { attachment_id: string; storage_path: string };
    const upload = await supabase.storage
      .from("submission-evidence")
      .createSignedUploadUrl(attachment.storage_path);
    if (upload.error || !upload.data) {
      return NextResponse.json({ message: "Upload authorization could not be created." }, { status: 503 });
    }

    return NextResponse.json({
      attachmentId: attachment.attachment_id,
      path: attachment.storage_path,
      token: upload.data.token,
      signedUrl: upload.data.signedUrl,
      expiresIn: 3600,
    });
  } catch {
    return NextResponse.json({ message: "Supabase is not configured for this environment." }, { status: 503 });
  }
}
