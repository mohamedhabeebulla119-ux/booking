import { authConfig } from "@/config/auth.config";
import { UserRole } from "@/types/enums";

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export function signToken(payload: JwtPayload): string {
  // Token signing stub - to be implemented with jsonwebtoken or jose in auth step
  return `mock_token_${payload.userId}`;
}

export function verifyToken(token: string): JwtPayload | null {
  // Token verification stub
  if (!token) return null;
  return {
    userId: "mock-user-id",
    email: "customer@example.com",
    role: UserRole.CUSTOMER,
  };
}
