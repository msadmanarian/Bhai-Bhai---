import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { isSameOrigin } from "@/lib/auth/request";

export async function requireApiUser(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return {
      response: NextResponse.json({ message: "Request origin is not allowed." }, { status: 403 }),
      user: null,
    };
  }
  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      response: NextResponse.json({ message: "Authentication required." }, { status: 401 }),
      user: null,
    };
  }
  return { response: null, user };
}
