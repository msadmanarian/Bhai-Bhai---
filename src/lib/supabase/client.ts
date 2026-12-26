"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getPublicSupabaseConfig } from "@/config/env";

export function createBhaiBhaiBrowserClient() {
  const config = getPublicSupabaseConfig();
  if (!config.configured) {
    throw new Error("Supabase is not configured. Add values from .env.example.");
  }

  return createBrowserClient(config.url, config.publishableKey);
}
