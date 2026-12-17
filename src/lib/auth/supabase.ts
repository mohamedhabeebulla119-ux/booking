import type { RegisterDto, LoginDto } from "@/types/dtos/auth.dto";

// Server-only exchange. Supabase credentials never go into the app session.
async function authRequest(path: string, body: object) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const apikey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !apikey) throw new Error("Supabase Auth is not configured");
  const response = await fetch(url + "/auth/v1/" + path, {
    method: "POST",
    headers: { apikey, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  if (response.status === 429) throw new Error("Too many attempts. Please try again later.");
  if (!response.ok) {
    throw new Error(path === "signup" ? "Registration failed. Check your email and password."
      : "Invalid credentials or unconfirmed email.");
  }
  return response.json();
}

export async function registerGuest({ email, password, ...profile }: RegisterDto) {
  await authRequest("signup", { email, password, data: profile });
}

export async function verifyGuest({ email, password }: LoginDto) {
  const { user, access_token } = await authRequest("token?grant_type=password", { email, password });
  if (!access_token || !user?.id || !user.email_confirmed_at || user.email?.toLowerCase() !== email) {
    throw new Error("Please confirm your email before signing in.");
  }
  const profile = user.user_metadata ?? {};
  const field = (value: unknown) => typeof value === "string" ? value.trim().slice(0, 100) : "";
  return {
    firstName: field(profile.firstName) || "Hotel",
    lastName: field(profile.lastName) || "Guest",
    phoneNumber: field(profile.phoneNumber) || null,
    country: field(profile.country) || "Sri Lanka",
  };
}
