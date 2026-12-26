import { NextRequest, NextResponse } from "next/server";
import { registrationSchema } from "@/lib/validations/forms";
import { createBhaiBhaiServerClient } from "@/lib/supabase/server";
import { isSameOrigin } from "@/lib/auth/request";
import { mapSupabaseAuthError } from "@/lib/auth/error";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ message: "Request origin is not allowed." }, { status: 403 });
  }

  const parsed = registrationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Please enter a valid name, email, and password." }, { status: 422 });
  }

  try {
    const supabase = await createBhaiBhaiServerClient();
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? `${request.nextUrl.protocol}//${request.headers.get("host")}`;
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: `${baseUrl}/auth/callback`,
        data: { display_name: parsed.data.name, preferred_language: "en" },
      },
    });

    if (error) {
      const mapped = mapSupabaseAuthError(error.message, error.status);
      return NextResponse.json({ message: mapped.message }, { status: error.status && error.status < 500 ? error.status : 400 });
    }

    if (!data.session) {
      return NextResponse.json({
        message: "Account created. Check your email to confirm your address.",
        next: "/login",
      });
    }

    return NextResponse.json({ message: "Account created.", next: "/dashboard" });
  } catch {
    return NextResponse.json({ message: "Supabase is not configured for this environment." }, { status: 503 });
  }
}
