import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth/api";
import { createBhaiBhaiServerClient } from "@/lib/supabase/server";
import { createCommunitySchema } from "@/lib/validations/community";

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.response) return auth.response;

  const parsed = createCommunitySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? "Please check community details." },
      { status: 422 },
    );
  }

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { data, error } = await supabase.rpc("create_community", {
      p_slug: parsed.data.slug,
      p_name: parsed.data.name,
      p_description: parsed.data.description ?? null,
    });
    if (error) {
      if (error.code === "23505") {
        return NextResponse.json({ message: "A community with this name or link already exists." }, { status: 409 });
      }
      return NextResponse.json({ message: "Community could not be created." }, { status: 422 });
    }
    return NextResponse.json({ id: data, next: `/communities/${data}` }, { status: 201 });
  } catch {
    return NextResponse.json({ message: "Supabase is not configured for this environment." }, { status: 503 });
  }
}
