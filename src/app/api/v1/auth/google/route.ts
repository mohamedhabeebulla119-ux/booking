import { sendError } from "@/utils/api-response";

// Google sign-in is disabled: the previous version accepted any email address
// without verifying it with Google, which let anyone sign in as any user.
// Re-enable only with real Google OAuth (verify the ID token server-side).
export async function POST() {
  return sendError("Google sign-in is not available. Please sign in with your email.", 410);
}
