import { cookies } from "next/headers";
import { authConfig } from "@/config/auth.config";
import { verifyToken, JwtPayload } from "./jwt";

export async function getCurrentUserSession(): Promise<JwtPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(authConfig.cookieName)?.value;
  if (!token) return null;
  return verifyToken(token);
}
