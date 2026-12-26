import { NextRequest, NextResponse } from "next/server";
import { loginSchema } from "@/lib/validations/forms";
import { createBhaiBhaiServerClient } from "@/lib/supabase/server";
import { isSameOrigin } from "@/lib/auth/request";
import { mapSupabaseAuthError } from "@/lib/auth/error";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ message: "Request origin is not allowed." }, { status: 403 });
  }

  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Please enter a valid email and password." }, { status: 422 });
  }

  try {
    const supabase = await createBhaiBhaiServerClient();
    const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error || !data.user) {
      const mapped = mapSupabaseAuthError(error?.message ?? "Authentication failed", error?.status);
      return NextResponse.json({ message: mapped.message }, { status: error?.status && error.status < 500 ? error.status : 401 });
    }
    return NextResponse.json({ message: "Signed in.", next: "/dashboard" });
  } catch {
    return NextResponse.json({ message: "Supabase is not configured for this environment." }, { status: 503 });
  }
}
