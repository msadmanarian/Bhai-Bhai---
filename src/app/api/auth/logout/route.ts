import { NextRequest, NextResponse } from "next/server";
import { createBhaiBhaiServerClient } from "@/lib/supabase/server";
import { isSameOrigin } from "@/lib/auth/request";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ message: "Request origin is not allowed." }, { status: 403 });
  }

  try {
    const supabase = await createBhaiBhaiServerClient();
    await supabase.auth.signOut();
  } catch {
    // Return a deterministic logout response even if configuration is unavailable.
  }

  return NextResponse.json({ message: "Signed out.", next: "/" });
}
