export type AuthErrorCode =
  | "invalid_configuration"
  | "invalid_credentials"
  | "invalid_input"
  | "email_not_confirmed"
  | "email_already_registered"
  | "rate_limited"
  | "unknown";

export function mapSupabaseAuthError(message: string, status?: number): {
  code: AuthErrorCode;
  message: string;
} {
  const normalized = message.toLowerCase();

  if (status === 429 || normalized.includes("rate limit")) {
    return { code: "rate_limited", message: "Too many attempts. Please wait and try again." };
  }
  if (normalized.includes("invalid login credentials")) {
    return { code: "invalid_credentials", message: "Email or password is incorrect." };
  }
  if (normalized.includes("email not confirmed")) {
    return { code: "email_not_confirmed", message: "Please confirm your email before signing in." };
  }
  if (
    normalized.includes("already registered") ||
    normalized.includes("already been registered") ||
    normalized.includes("user already registered")
  ) {
    return { code: "email_already_registered", message: "An account already exists for this email." };
  }
  if (normalized.includes("captcha")) {
    return { code: "rate_limited", message: "Sign-in could not be completed. Please try again." };
  }

  return { code: "unknown", message: "The request could not be completed. Please try again." };
}
