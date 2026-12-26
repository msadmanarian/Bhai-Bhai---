export const publicEnv = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabasePublishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
};

export function isSupabaseConfigured() {
  return Boolean(publicEnv.supabaseUrl && publicEnv.supabasePublishableKey);
}

export function getPublicSupabaseConfig():
  | { configured: true; url: string; publishableKey: string }
  | { configured: false; url: ""; publishableKey: "" } {
  if (!isSupabaseConfigured()) {
    return { configured: false, url: "", publishableKey: "" };
  }

  try {
    const url = new URL(publicEnv.supabaseUrl);
    if (!["http:", "https:"].includes(url.protocol)) {
      return { configured: false, url: "", publishableKey: "" };
    }
  } catch {
    return { configured: false, url: "", publishableKey: "" };
  }

  return {
    configured: true,
    url: publicEnv.supabaseUrl,
    publishableKey: publicEnv.supabasePublishableKey,
  };
}
