"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName?: string;
  role: string;
  avatarUrl?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isGuest: boolean;
  isLoading: boolean;
  loginWithGoogle: (customEmail?: string, customName?: string) => Promise<{ success: boolean; error?: string }>;
  sendGmailOtp: (email: string) => Promise<{ success: boolean; devOtp?: string; message?: string; error?: string }>;
  verifyGmailOtp: (email: string, code: string) => Promise<{ success: boolean; error?: string }>;
  loginWithEmail: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  registerUser: (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phoneNumber?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = "hotelboss_auth_user";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Load session from cookie/API or localStorage
  useEffect(() => {
    async function loadSession() {
      try {
        // First check localStorage for instant render
        const stored = typeof window !== "undefined" ? localStorage.getItem(LOCAL_STORAGE_KEY) : null;
        if (stored) {
          try {
            setUser(JSON.parse(stored));
          } catch (e) {
            localStorage.removeItem(LOCAL_STORAGE_KEY);
          }
        }

        // Verify with API
        const res = await fetch("/api/v1/auth/me");
        if (res.ok) {
          const json = await res.json();
          if (json.success && json.data) {
            const userData: AuthUser = {
              id: json.data.userId || json.data.id,
              email: json.data.email,
              firstName: json.data.firstName || json.data.email.split("@")[0],
              lastName: json.data.lastName || "",
              role: json.data.role || "CUSTOMER",
              avatarUrl: json.data.avatarUrl,
            };
            setUser(userData);
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(userData));
          }
        } else if (res.status === 401) {
          // If server says unauthorized, clear
          setUser(null);
          localStorage.removeItem(LOCAL_STORAGE_KEY);
        }
      } catch (err) {
        console.warn("Failed to check auth session:", err);
      } finally {
        setIsLoading(false);
      }
    }

    loadSession();
  }, []);

  const saveUserSession = (userData: AuthUser) => {
    setUser(userData);
    if (typeof window !== "undefined") {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(userData));
    }
  };

  const loginWithGoogle = async (customEmail?: string, customName?: string) => {
    try {
      setIsLoading(true);
      const email = customEmail || "guest.traveler@gmail.com";
      const nameParts = (customName || "Sri Lankan Traveler").split(" ");
      const firstName = nameParts[0] || "Traveler";
      const lastName = nameParts.slice(1).join(" ") || "Guest";

      const res = await fetch("/api/v1/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          firstName,
          lastName,
          avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(firstName)}`,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Google sign-in failed");
      }

      const u = data.data.user;
      saveUserSession({
        id: u.id,
        email: u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        role: u.role?.name || "CUSTOMER",
        avatarUrl: u.avatarUrl,
      });

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  const sendGmailOtp = async (email: string) => {
    try {
      const res = await fetch("/api/v1/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to send verification code");
      }

      return {
        success: true,
        devOtp: data.data?.devOtp,
        message: data.message,
      };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const verifyGmailOtp = async (email: string, code: string) => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Invalid verification code");
      }

      const u = data.data.user;
      saveUserSession({
        id: u.id,
        email: u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        role: u.role?.name || "CUSTOMER",
        avatarUrl: u.avatarUrl,
      });

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Login failed");
      }

      const u = data.data.user;
      saveUserSession({
        id: u.id,
        email: u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        role: u.role?.name || "CUSTOMER",
        avatarUrl: u.avatarUrl,
      });

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  const registerUser = async (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phoneNumber?: string;
  }) => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Registration failed");
      }

      const u = json.data.user;
      saveUserSession({
        id: u.id,
        email: u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        role: u.role?.name || "CUSTOMER",
        avatarUrl: u.avatarUrl,
      });

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/v1/auth/logout", { method: "POST" });
    } catch (e) {
      // ignore
    }
    setUser(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      // clear cookie on client side too
      document.cookie = "hotel_booking_token=; path=/; max-age=0;";
    }
    router.push("/");
    router.refresh();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isGuest: !user,
        isLoading,
        loginWithGoogle,
        sendGmailOtp,
        verifyGmailOtp,
        loginWithEmail,
        registerUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
