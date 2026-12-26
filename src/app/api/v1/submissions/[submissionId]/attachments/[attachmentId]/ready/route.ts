import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiUser } from "@/lib/auth/api";
import { createBhaiBhaiServerClient } from "@/lib/supabase/server";

const readySchema = z.object({ path: z.string().min(1).max(300) });

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ submissionId: string; attachmentId: string }> },
) {
  const auth = await requireApiUser(request);
  if (auth.response) return auth.response;
  const { attachmentId } = await context.params;
  const parsed = readySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Upload path is missing." }, { status: 422 });
  }

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { error } = await supabase.rpc("mark_submission_attachment_ready", {
      p_attachment_id: attachmentId,
      p_storage_path: parsed.data.path,
    });
    if (error) {
      return NextResponse.json({ message: "Upload could not be confirmed." }, { status: 409 });
    }
    return NextResponse.json({ message: "Upload confirmed." });
  } catch {
    return NextResponse.json({ message: "Supabase is not configured for this environment." }, { status: 503 });
  }
}
