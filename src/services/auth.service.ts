import { registerGuest, verifyGuest } from "@/lib/auth/supabase";
import { db } from "@/lib/db/client";
import { signToken } from "@/lib/auth/jwt";
import { hashPassword, comparePassword } from "@/lib/auth/password";
import { saveOtp, verifyOtp, generateOtp, otpCooldownSeconds } from "@/lib/auth/otp";
import { sendLoginCodeEmail } from "@/lib/email/booking-emails";
import { UserRole } from "@/types/enums";
import { LoginDto, RegisterDto, AuthResponseDto } from "@/types/dtos/auth.dto";

export class AuthService {
  async register(data: RegisterDto) {
    await registerGuest({ ...data, email: data.email.trim().toLowerCase() });
  }

  async login(data: LoginDto): Promise<AuthResponseDto> {
    const email = data.email.trim().toLowerCase();
    let user = await db.user.findUnique({ where: { email }, include: { role: true } });
    // Existing staff identities can only authenticate with their local password.
    if (!user || !(await comparePassword(data.password, user.passwordHash))) {
      if (user && user.role.name !== "CUSTOMER") throw new Error("Invalid email or password");
      const profile = await verifyGuest({ email, password: data.password });
      if (!user) {
        user = await db.user.create({
          data: {
            email, ...profile, passwordHash: "SUPABASE",
            role: { connectOrCreate: {
              where: { name: "CUSTOMER" },
              create: { name: "CUSTOMER", description: "Standard hotel guest" },
            } },
          },
          include: { role: true },
        });
      }
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: (user.role?.name as UserRole) || UserRole.CUSTOMER,
      firstName: user.firstName,
      lastName: user.lastName,
      avatarUrl: user.avatarUrl || undefined,
    });

    const { passwordHash: _, ...userWithoutPassword } = user;
    return {
      user: {
        ...userWithoutPassword,
        role: {
          id: user.role.id,
          name: (user.role.name as UserRole) || UserRole.CUSTOMER,
          description: user.role.description,
          createdAt: user.role.createdAt,
          updatedAt: user.role.updatedAt,
        },
      },
      token,
    };
  }

  async loginWithGoogle(googleData: {
    email: string;
    firstName: string;
    lastName: string;
    avatarUrl?: string;
  }): Promise<AuthResponseDto> {
    const email = googleData.email.toLowerCase().trim();

    try {
      let user = await db.user.findUnique({
        where: { email },
        include: { role: true },
      });

      if (!user) {
        let customerRole = await db.role.findFirst({
          where: { name: "CUSTOMER" },
        });

        if (!customerRole) {
          customerRole = await db.role.create({
            data: { name: "CUSTOMER", description: "Standard hotel guest" },
          });
        }

        user = await db.user.create({
          data: {
            email,
            firstName: googleData.firstName,
            lastName: googleData.lastName,
            avatarUrl: googleData.avatarUrl || null,
            passwordHash: await hashPassword(Math.random().toString(36)),
            roleId: customerRole.id,
          },
          include: { role: true },
        });
      }

      const token = signToken({
        userId: user.id,
        email: user.email,
        role: (user.role?.name as UserRole) || UserRole.CUSTOMER,
        firstName: user.firstName,
        lastName: user.lastName,
        avatarUrl: user.avatarUrl || undefined,
      });

      const { passwordHash: _, ...userWithoutPassword } = user;
      return {
        user: {
          ...userWithoutPassword,
          role: {
            id: user.role.id,
            name: (user.role.name as UserRole) || UserRole.CUSTOMER,
            description: user.role.description,
            createdAt: user.role.createdAt,
            updatedAt: user.role.updatedAt,
          },
        },
        token,
      };
    } catch (err: any) {
      console.error("Email sign-in failed:", err);
      throw new Error("Sign-in failed. Please try again.");
    }
  }

  /** Admin/staff accounts must use their password — never a mailed code. */
  private async assertNotStaff(email: string) {
    const user = await db.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      select: { role: { select: { name: true } } },
    });
    if (user && (user.role?.name === "ADMIN" || user.role?.name === "STAFF")) {
      throw new Error("Staff accounts sign in with their password. Open the admin page to sign in.");
    }
  }

  async sendGmailOtp(email: string): Promise<{ message: string }> {
    await this.assertNotStaff(email);
    const wait = otpCooldownSeconds(email);
    if (wait > 0) {
      throw new Error(`Please wait ${wait} seconds before requesting a new code.`);
    }
    const code = generateOtp();
    saveOtp(email, code);

    const sent = await sendLoginCodeEmail(email.trim(), code);
    if (!sent) {
      throw new Error("We could not send the email right now. Please try again shortly.");
    }

    return {
      message: `We emailed a 6-digit sign-in code to ${email}. It expires in 10 minutes.`,
    };
  }

  async verifyGmailOtp(email: string, code: string): Promise<AuthResponseDto> {
    await this.assertNotStaff(email);
    const isValid = verifyOtp(email, code);
    if (!isValid) {
      throw new Error("Invalid or expired verification code");
    }

    const emailName = email.split("@")[0] || "Guest";
    const firstName = emailName.charAt(0).toUpperCase() + emailName.slice(1);

    return this.loginWithGoogle({
      email,
      firstName,
      lastName: "Guest",
    });
  }
}

export const authService = new AuthService();

