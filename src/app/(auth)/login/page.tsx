"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";

import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/features/auth/context/auth-context";
import {
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Clock,
  Compass,
  Building,
  Check,
} from "lucide-react";


function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loginWithGoogle, sendGmailOtp, verifyGmailOtp, loginWithEmail } = useAuth();


  const requested = searchParams.get("redirect") || "";
  const redirectUrl = /^\/(?!\/)/.test(requested) && !/[\\\s]/.test(requested) ? requested : "/dashboard";
  // Opening /admin sends people here with ?redirect=/admin… → show the staff sign-in
  const isStaffLogin = redirectUrl.startsWith("/admin");

  /** Staff always land in the admin panel; guests never do. */
  const goAfterLogin = async () => {
    let role = "CUSTOMER";
    try {
      const me = await fetch("/api/v1/auth/me").then((r) => r.json());
      role = me?.data?.role || "CUSTOMER";
    } catch {
      // fall back to customer destination
    }
    const isStaff = role === "ADMIN" || role === "STAFF";
    const target = isStaff
      ? redirectUrl.startsWith("/admin")
        ? redirectUrl
        : "/admin"
      : redirectUrl.startsWith("/admin")
      ? "/dashboard"
      : redirectUrl;
    router.push(target);
    router.refresh();
  };
  const reason = searchParams.get("reason");
  const isBookingAuth = reason === "booking_auth_required" || redirectUrl.includes("/booking");

  const [activeTab, setActiveTab] = useState<"gmail-otp" | "password">(isStaffLogin ? "password" : "gmail-otp");

  // Google State

  // Gmail OTP State
  const [gmailAddress, setGmailAddress] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState(["", "", "", "", "", ""]);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpTimer, setOtpTimer] = useState(60);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Password State
  const [passwordEmail, setPasswordEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Status messages
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Timer countdown for OTP resend
  useEffect(() => {
    let interval: any;
    if (otpSent && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpSent, otpTimer]);

  // Handle Send Gmail OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!gmailAddress || !gmailAddress.includes("@")) {
      setErrorMessage("Please enter a valid Gmail / Email address");
      return;
    }

    try {
      setOtpLoading(true);
      const res = await sendGmailOtp(gmailAddress);

      if (res.success) {
        setOtpSent(true);
        setOtpTimer(60);
        setSuccessMessage(res.message || `Verification code dispatched to ${gmailAddress}`);
        // Focus first OTP input
        setTimeout(() => otpInputRefs.current[0]?.focus(), 100);
      } else {
        setErrorMessage(res.error || "Failed to dispatch verification code");
      }
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setOtpLoading(false);
    }
  };

  // Handle OTP digit changes
  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      // Pasted full 6-digit code
      const digits = value.replace(/\D/g, "").slice(0, 6).split("");
      const newOtp = [...otpCode];
      digits.forEach((d, i) => {
        newOtp[i] = d;
      });
      setOtpCode(newOtp);
      const nextIndex = Math.min(digits.length, 5);
      otpInputRefs.current[nextIndex]?.focus();
      return;
    }

    const newOtp = [...otpCode];
    newOtp[index] = value;
    setOtpCode(newOtp);

    // Auto-advance
    if (value && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpCode[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  // Verify Gmail OTP
  const handleVerifyOtp = async () => {
    const fullCode = otpCode.join("");
    if (fullCode.length !== 6) {
      setErrorMessage("Please enter all 6 digits of your verification code");
      return;
    }

    try {
      setOtpLoading(true);
      setErrorMessage(null);
      const res = await verifyGmailOtp(gmailAddress, fullCode);

      if (res.success) {
        setSuccessMessage("Signed in. Redirecting…");
        await goAfterLogin();
      } else {
        setErrorMessage(res.error || "Invalid verification code. Please check and try again.");
      }
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setOtpLoading(false);
    }
  };

  // Handle standard password login
  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!passwordEmail || !password) {
      setErrorMessage("Please enter both email and password");
      return;
    }

    try {
      setPasswordLoading(true);
      const res = await loginWithEmail(passwordEmail, password);

      if (res.success) {
        setSuccessMessage("Signed in. Redirecting…");
        await goAfterLogin();
      } else {
        setErrorMessage(res.error || "Invalid credentials");
      }
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setPasswordLoading(false);
    }
  };



  return (
    <div className="space-y-6">
      {/* 1. Header Notification Banner if arriving from room booking */}
      {isBookingAuth && (
        <div className="bg-brand-50 border border-brand-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-start space-x-3">
            <div className="w-9 h-9 rounded-full bg-brand-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Building className="w-5 h-5" />
            </div>

            <div>
              <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-1.5">
                Sign in to Complete Your Reservation
              </h3>
              <p className="text-xs text-neutral-600 mt-0.5 leading-relaxed">
                Sign in with your email to finish your booking.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. Main Title */}
      <div>
        <h2 className="text-2xl font-bold text-neutral-900 tracking-tight">
          {isStaffLogin ? "Staff sign in" : "Find your booking"}
        </h2>
        <p className="text-xs text-neutral-500 mt-1">
          {isStaffLogin
            ? "Hotel admin and staff: sign in with your email and password"
            : isBookingAuth
            ? "Verify your account to proceed directly to booking checkout"
            : "Enter the email you booked with. We will email you a 6-digit code."}
        </p>
      </div>

      {/* 3. Global Alert Banners */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-800 text-xs p-3.5 rounded-xl flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3.5 rounded-xl flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}


      {/* TAB CONTENT 1: GMAIL VERIFICATION CODE (OTP) */}
      {activeTab === "gmail-otp" && (
        <div className="space-y-4 pt-1">
          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1.5">
                  Your Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    placeholder="example@gmail.com"
                    value={gmailAddress}
                    onChange={(e) => setGmailAddress(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-neutral-300 rounded-xl text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-600/30 focus:border-brand-600"
                  />
                </div>
                <p className="text-[11px] text-neutral-500 mt-1">
                  
                </p>
              </div>

              <button
                type="submit"
                disabled={otpLoading}
                className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm rounded-xl transition-all shadow-md flex items-center justify-center space-x-2"
              >
                {otpLoading ? (
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Send Verification Code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-neutral-800">
                    Enter the 6-digit code sent to:
                  </span>
                  <div className="text-xs font-semibold text-brand-600">{gmailAddress}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtpCode(["", "", "", "", "", ""]);
                  }}
                  className="text-[11px] text-neutral-500 hover:text-neutral-900 underline"
                >
                  Change Email
                </button>
              </div>

              {/* 6 Digit Input Boxes */}
              <div className="flex justify-between gap-2">
                {otpCode.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpInputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="w-11 h-12 text-center text-lg font-bold bg-neutral-50 border-2 border-neutral-200 focus:border-brand-600 focus:bg-white rounded-xl focus:outline-none transition-all shadow-inner"
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={otpLoading || otpCode.join("").length !== 6}
                className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl transition-all shadow-md flex items-center justify-center space-x-2"
              >
                {otpLoading ? (
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify & Continue</span>
                  </>
                )}
              </button>

              {/* Resend Timer */}
              <div className="text-center text-xs text-neutral-500 pt-1">
                {otpTimer > 0 ? (
                  <span className="flex items-center justify-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Resend code in {otpTimer}s
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="text-brand-600 font-bold hover:underline"
                  >
                    Resend verification code
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT 2: STANDARD EMAIL & PASSWORD */}
      {activeTab === "password" && (
        <form onSubmit={handlePasswordLogin} className="space-y-4 pt-1">
          <div>
            <label className="block text-xs font-bold text-neutral-700 mb-1">Email address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={passwordEmail}
                onChange={(e) => setPasswordEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-white border border-neutral-300 rounded-xl text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-600/30 focus:border-brand-600"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-neutral-700">Password</label>
              <Link href="/forgot-password" className="text-xs text-brand-600 hover:underline font-semibold">
                Forgot?
              </Link>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-10 py-2.5 bg-white border border-neutral-300 rounded-xl text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-600/30 focus:border-brand-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-700"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={passwordLoading}
            className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm rounded-xl transition-all shadow-md flex items-center justify-center space-x-2"
          >
            {passwordLoading ? (
              <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>
      )}




    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-neutral-400">Loading…..</div>}>
      <LoginForm />
    </Suspense>
  );
}

