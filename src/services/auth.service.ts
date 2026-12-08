import { db } from "@/lib/db/client";
import { signToken } from "@/lib/auth/jwt";
import { hashPassword, comparePassword } from "@/lib/auth/password";
import { saveOtp, verifyOtp, generateOtp, otpCooldownSeconds } from "@/lib/auth/otp";
import { sendLoginCodeEmail } from "@/lib/email/booking-emails";
import { UserRole } from "@/types/enums";
import { LoginDto, RegisterDto, AuthResponseDto } from "@/types/dtos/auth.dto";

export class AuthService {
  async register(data: RegisterDto): Promise<AuthResponseDto> {
    const email = data.email.toLowerCase().trim();

    try {
      // Check if user exists in DB
      const existing = await db.user.findUnique({
        where: { email },
      });

      if (existing) {
        throw new Error("An account with this email already exists");
      }

      // Find or create customer role
      let customerRole = await db.role.findFirst({
        where: { name: "CUSTOMER" },
      });

      if (!customerRole) {
        customerRole = await db.role.create({
          data: {
            name: "CUSTOMER",
            description: "Standard hotel guest",
          },
        });
      }

      const passwordHash = await hashPassword(data.password);

      const created = await db.user.create({
        data: {
          email,
          firstName: data.firstName,
          lastName: data.lastName,
          passwordHash,
          phoneNumber: data.phoneNumber || null,
          country: data.country || "Sri Lanka",
          roleId: customerRole.id,
        },
        include: { role: true },
      });

      const token = signToken({
        userId: created.id,
        email: created.email,
        role: UserRole.CUSTOMER,
        firstName: created.firstName,
        lastName: created.lastName,
        avatarUrl: created.avatarUrl || undefined,
      });

      const { passwordHash: _, ...userWithoutPassword } = created;
      return {
        user: {
          ...userWithoutPassword,
          role: {
            id: customerRole.id,
            name: UserRole.CUSTOMER,
            description: customerRole.description,
            createdAt: customerRole.createdAt,
            updatedAt: customerRole.updatedAt,
          },
        },
        token,
      };
    } catch (err: any) {
      if (err.message && err.message.includes("already exists")) {
        throw err;
      }

      console.error("Registration failed:", err);
      throw new Error("Registration failed. Please try again.");
    }
  }

  async login(data: LoginDto): Promise<AuthResponseDto> {
    const email = data.email.toLowerCase().trim();

    // Unknown email and wrong password give the same answer (no account probing).
    const user = await db.user.findUnique({
      where: { email },
      include: { role: true },
    });
    if (!user || !(await comparePassword(data.password, user.passwordHash))) {
      throw new Error("Invalid email or password");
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

