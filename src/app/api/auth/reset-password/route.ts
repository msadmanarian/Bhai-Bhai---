import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createBhaiBhaiServerClient } from "@/lib/supabase/server";
import { isSameOrigin } from "@/lib/auth/request";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ message: "Request origin is not allowed." }, { status: 403 });
  }

  const parsed = z
    .object({ password: z.string().min(8).max(72) })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Password must be at least 8 characters." }, { status: 422 });
  }

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { data, error: userError } = await supabase.auth.getUser();
    if (userError || !data.user) {
      return NextResponse.json({ message: "Recovery session is missing or expired." }, { status: 401 });
    }
    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    if (error) {
      return NextResponse.json({ message: "Password could not be updated. Please try again." }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ message: "Supabase is not configured for this environment." }, { status: 503 });
  }

  return NextResponse.json({ message: "Password updated.", next: "/dashboard" });
}
