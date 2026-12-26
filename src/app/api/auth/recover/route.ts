import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createBhaiBhaiServerClient } from "@/lib/supabase/server";
import { isSameOrigin } from "@/lib/auth/request";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ message: "Request origin is not allowed." }, { status: 403 });
  }

  const parsed = z.object({ email: z.email() }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Please enter a valid email." }, { status: 422 });
  }

  try {
    const supabase = await createBhaiBhaiServerClient();
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? `${request.nextUrl.protocol}//${request.headers.get("host")}`;
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${baseUrl}/auth/callback?next=/reset-password`,
    });
    if (error) {
      return NextResponse.json({ message: "Recovery could not be started. Please try again." }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ message: "Supabase is not configured for this environment." }, { status: 503 });
  }

  return NextResponse.json({
    message: "If an account exists for this email, recovery instructions will be sent.",
  });
}
