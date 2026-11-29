// app/shop/auth/login/page.tsx
"use client";

import React, { useState, Suspense, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Lock,
  Mail,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Loader2,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  Briefcase,
  ArrowRight,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import { useCustomerAuth } from "@/context/customer-auth-context";

function CustomerLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/shop";

  const { loginWithPassword, requestOtp, verifyOtp } = useCustomerAuth();
  const [, startTransition] = useTransition();

  const [authMode, setAuthMode] = useState<"password" | "otp" | "verify">("password");

  // Password state
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  // OTP Login state
  const [otpEmail, setOtpEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpSuccessMsg, setOtpSuccessMsg] = useState("");

  // Verification Desk State
  const [verifyEmail, setVerifyEmail] = useState("");
  const [verifyCode, setVerifyCode] = useState("");
  const [verifyStep, setVerifyStep] = useState<"request" | "confirm">("request");
  const [unverifiedNotice, setUnverifiedNotice] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 1. Password Login
  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setUnverifiedNotice(null);
    setLoading(true);

    try {
      await loginWithPassword(identifier.trim(), password);
      startTransition(() => {
        router.push(redirectUrl);
      });
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      const message =
        typeof detail === "string" ? detail : err.message || "Invalid customer credentials.";

      // Intercept backend 403 unverified gate
      if (message.toLowerCase().includes("verify your email")) {
        setUnverifiedNotice(identifier.trim());
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  // 2. Request Login OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await requestOtp(otpEmail.trim().toLowerCase(), "email", "login");
      setOtpSent(true);
      setOtpSuccessMsg(`A 6-digit passcode has been sent to ${otpEmail.trim().toLowerCase()}.`);
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      const message =
        typeof detail === "string"
          ? detail
          : err.message || "Unable to dispatch OTP code. Please check your email.";

      if (message.toLowerCase().includes("verify your email")) {
        setUnverifiedNotice(otpEmail.trim());
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  // 3. Confirm Login OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await verifyOtp(otpEmail.trim().toLowerCase(), otpCode.trim(), "email", "login");
      startTransition(() => {
        router.push(redirectUrl);
      });
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : err.message || "Invalid or expired OTP code."
      );
    } finally {
      setLoading(false);
    }
  };

  // 4. Dispatch Email Verification Code (Registration Purpose)
  const handleRequestRegistrationOtp = async (overrideEmail?: string) => {
    const target = (overrideEmail || verifyEmail).trim().toLowerCase();
    if (!target) return;

    setError(null);
    setLoading(true);

    try {
      await requestOtp(target, "email", "registration");
      setVerifyEmail(target);
      setVerifyStep("confirm");
      setAuthMode("verify");
      setUnverifiedNotice(null);
      setOtpSuccessMsg(`A verification code was dispatched to ${target}.`);
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : err.message || "Unable to send verification code."
      );
    } finally {
      setLoading(false);
    }
  };

  // 5. Confirm Registration Code & Activate Account
  const handleConfirmRegistrationOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await verifyOtp(verifyEmail.trim().toLowerCase(), verifyCode.trim(), "email", "registration");
      startTransition(() => {
        router.push(redirectUrl);
      });
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : err.message || "Invalid or expired verification code."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF7] flex flex-col lg:flex-row text-[#172B15]">
      {/* Left Visual Brand Panel */}
      <div className="relative hidden lg:flex lg:w-1/2 bg-[#172B15] text-white flex-col justify-between p-12 xl:p-16 overflow-hidden border-r border-[#2D5A1E]/30 select-none">
        <div className="absolute -top-24 -left-24 w-80 h-80 bg-[#8CC63F]/15 rounded-full blur-2xl pointer-events-none will-change-transform" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-[#2D5A1E]/40 rounded-full blur-2xl pointer-events-none will-change-transform" />

        <div className="relative z-10 flex items-center justify-between">
          <Link href="/shop" prefetch={false} className="flex items-center space-x-3 group">
            <div className="w-11 h-11 bg-white/10 rounded-2xl p-2 border border-white/15 flex items-center justify-center shadow-xs group-hover:border-[#8CC63F]/50 transition-colors">
              <Image
                src="/logo1.png"
                alt="EnergyMax Logo"
                width={36}
                height={36}
                priority
                className="object-contain"
              />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#8CC63F] block">
                ENERGYMAX
              </span>
              <span className="text-[10px] text-neutral-400 uppercase tracking-widest font-medium">
                Client Sanctuary
              </span>
            </div>
          </Link>

          <Link
            href="/shop"
            prefetch={false}
            className="text-xs font-bold uppercase tracking-wider text-neutral-400 hover:text-[#8CC63F] transition-colors flex items-center space-x-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Shop</span>
          </Link>
        </div>

        <div className="relative z-10 my-auto py-8 space-y-8 max-w-lg">
          <div className="space-y-3">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-[#8CC63F]/15 border border-[#8CC63F]/30">
              <Sparkles className="w-3.5 h-3.5 text-[#8CC63F]" />
              <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#8CC63F]">
                Verified Member Portal
              </span>
            </div>

            <h2 className="text-3xl xl:text-4xl font-light tracking-tight text-white leading-tight">
              Direct Access to <br />
              <span className="font-serif italic text-[#8CC63F]">Cellular Vitality.</span>
            </h2>

            <p className="text-xs xl:text-sm text-neutral-300 font-normal leading-relaxed">
              Track custom formulations, access automated subscription replenishments, and consult verified laboratory batch analyses.
            </p>
          </div>

          <div className="relative w-full h-52 xl:h-60 rounded-3xl overflow-hidden border border-white/15 shadow-xl bg-neutral-900/60">
            <Image
              src="/newbanner1.png"
              alt="EnergyMax Collection"
              fill
              sizes="(max-width: 1024px) 1px, 45vw"
              quality={75}
              priority
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-white">
              <div>
                <p className="text-xs font-semibold text-white tracking-wide">maXilin Superprobiotics</p>
                <p className="text-[10px] text-neutral-400 font-mono">1 Trillion CFU Potency Matrix</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#8CC63F]/20 border border-[#8CC63F]/40 text-[#8CC63F] text-[9px] font-bold uppercase tracking-wider">
                Direct Client Desk
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center space-x-2 text-neutral-400 pt-4 border-t border-white/10">
          <ShieldCheck className="w-4 h-4 text-[#8CC63F]" />
          <span className="text-[10px] uppercase tracking-wider font-medium">
            256-Bit TLS Direct Client Encryption Enforced
          </span>
        </div>
      </div>

      {/* Right Authentication Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 lg:p-16 bg-[#FAFAF7]">
        <div className="max-w-md w-full bg-white text-[#172B15] p-8 sm:p-10 rounded-3xl border border-[#2D5A1E]/15 shadow-lg space-y-6 relative">
          
          {/* Mobile Back Link */}
          <div className="flex items-center justify-between lg:hidden pb-4 border-b border-neutral-100">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-[#172B15] p-1.5 flex items-center justify-center">
                <Image src="/logo1.png" alt="EnergyMax Logo" width={20} height={20} className="object-contain" priority />
              </div>
              <span className="text-xs font-bold text-[#172B15] tracking-widest uppercase">EnergyMax</span>
            </div>
            <Link href="/shop" prefetch={false} className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 hover:text-[#2D5A1E]">
              Storefront
            </Link>
          </div>

          {/* Heading */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#639E1F] block">
              {authMode === "verify" ? "Account Activation" : "Direct Customer Access"}
            </span>
            <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-[#172B15]">
              {authMode === "verify" ? (
                <>Verify <span className="font-serif italic text-[#2D5A1E]">Email Address</span></>
              ) : (
                <>Client <span className="font-serif italic text-[#2D5A1E]">Sign In</span></>
              )}
            </h1>
            <p className="text-xs text-neutral-500">
              {authMode === "verify"
                ? "Enter your registered email to receive an activation passcode."
                : "Welcome back. Choose your preferred authentication method."}
            </p>
          </div>

          {/* Partner Ecosystem Banner */}
          {authMode !== "verify" && (
            <div className="p-3.5 rounded-2xl bg-[#F2F8ED] border border-[#639E1F]/25 flex items-center justify-between gap-3">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-xl bg-[#639E1F]/15 text-[#2D5A1E] flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#172B15] tracking-tight">Looking to build a business?</p>
                  <Link
                    href="/opportunity"
                    prefetch={false}
                    className="text-[11px] font-medium text-[#2D5A1E] hover:text-[#639E1F] inline-flex items-center space-x-1 group"
                  >
                    <span>Become a Partner</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>

              <a
                href="https://cabinet.energymaxgroup.in/cabinet/registration"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-xl bg-white border border-[#2D5A1E]/15 text-[#172B15] text-[10px] font-bold uppercase tracking-wider hover:bg-[#172B15] hover:text-white transition-all shadow-xs shrink-0 flex items-center space-x-1"
              >
                <span>Partner Sign In</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>
          )}

          {/* Mode Switcher */}
          {authMode !== "verify" ? (
            <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#FAFAF7] border border-[#2D5A1E]/15 text-xs font-bold uppercase tracking-wider">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("password");
                  setError(null);
                  setUnverifiedNotice(null);
                }}
                className={`py-2.5 rounded-xl transition-all cursor-pointer ${
                  authMode === "password"
                    ? "bg-white text-[#172B15] shadow-xs"
                    : "text-neutral-400 hover:text-[#172B15]"
                }`}
              >
                Password
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("otp");
                  setError(null);
                  setUnverifiedNotice(null);
                }}
                className={`py-2.5 rounded-xl transition-all cursor-pointer ${
                  authMode === "otp"
                    ? "bg-white text-[#172B15] shadow-xs"
                    : "text-neutral-400 hover:text-[#172B15]"
                }`}
              >
                Email OTP
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between pb-1">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("password");
                  setError(null);
                  setOtpSuccessMsg("");
                }}
                className="inline-flex items-center space-x-1 text-xs text-neutral-500 hover:text-[#172B15] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Sign In</span>
              </button>
            </div>
          )}

          {/* Unverified Account Reactive Notification */}
          {unverifiedNotice && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2.5 animate-in fade-in duration-200">
              <div className="flex items-center space-x-2 font-bold">
                <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Verification Required</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Your email address has not been confirmed yet. Activate your account to sign in.
              </p>
              <button
                type="button"
                onClick={() => handleRequestRegistrationOtp(unverifiedNotice)}
                className="w-full py-2 bg-amber-600 text-white rounded-xl font-bold uppercase tracking-wider text-[10px] hover:bg-amber-700 transition-colors shadow-xs cursor-pointer"
              >
                Send Activation Code Now
              </button>
            </div>
          )}

          {/* Error Alert */}
          {error && !unverifiedNotice && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center space-x-2 animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* MODE 1: PASSWORD FORM */}
          {authMode === "password" && (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                  Username, Email or Phone *
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="name@example.com or username"
                    className="w-full bg-[#FAFAF7] border border-[#2D5A1E]/15 rounded-2xl px-4 py-3 pl-11 text-xs text-[#172B15] placeholder:text-neutral-400 focus:outline-none focus:border-[#639E1F] transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                    Password *
                  </label>
                  <Link
                    href="/shop/auth/forgot-password"
                    prefetch={false}
                    className="text-[10px] font-semibold text-[#639E1F] hover:underline cursor-pointer"
                  >
                    Forgot passcode?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 w-4 h-4 text-neutral-400" />
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-[#FAFAF7] border border-[#2D5A1E]/15 rounded-2xl px-4 py-3 pl-11 text-xs text-[#172B15] placeholder:text-neutral-400 focus:outline-none focus:border-[#639E1F] transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-2xl bg-[#172B15] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#2D5A1E] transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 shadow-xs cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Validating...</span>
                  </>
                ) : (
                  <span>Sign In</span>
                )}
              </button>

              {/* Dedicated Verification Link */}
              <div className="text-center pt-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("verify");
                    setVerifyStep("request");
                    setError(null);
                    setUnverifiedNotice(null);
                    if (identifier.includes("@")) {
                      setVerifyEmail(identifier);
                    }
                  }}
                  className="text-[11px] text-[#2D5A1E] hover:text-[#639E1F] hover:underline font-medium cursor-pointer"
                >
                  Unverified account? Complete email verification
                </button>
              </div>
            </form>
          )}

          {/* MODE 2: EMAIL OTP FORM */}
          {authMode === "otp" && (
            <div className="space-y-4">
              {otpSuccessMsg && (
                <div className="p-3.5 rounded-2xl bg-[#8CC63F]/15 border border-[#8CC63F]/30 text-[#172B15] text-xs flex items-center space-x-2 animate-in fade-in duration-200">
                  <CheckCircle2 className="w-4 h-4 text-[#2D5A1E] shrink-0" />
                  <span>{otpSuccessMsg}</span>
                </div>
              )}

              {!otpSent ? (
                <form onSubmit={handleRequestOtp} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                      Registered Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-3.5 w-4 h-4 text-neutral-400" />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={otpEmail}
                        onChange={(e) => setOtpEmail(e.target.value)}
                        placeholder="client@energymax.com"
                        className="w-full bg-[#FAFAF7] border border-[#2D5A1E]/15 rounded-2xl px-4 py-3 pl-11 text-xs text-[#172B15] placeholder:text-neutral-400 focus:outline-none focus:border-[#639E1F] transition-colors"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-2xl bg-[#639E1F] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#528419] transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 shadow-xs cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Dispatching Code...</span>
                      </>
                    ) : (
                      <span>Send 6-Digit Code</span>
                    )}
                  </button>

                  <div className="text-center pt-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("verify");
                        setVerifyStep("request");
                        setError(null);
                        setUnverifiedNotice(null);
                        setVerifyEmail(otpEmail);
                      }}
                      className="text-[11px] text-[#2D5A1E] hover:text-[#639E1F] hover:underline font-medium cursor-pointer"
                    >
                      Unverified account? Complete email verification
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                        Enter 6-Digit Passcode *
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setOtpSent(false);
                          setOtpCode("");
                        }}
                        className="text-[10px] font-semibold text-[#639E1F] hover:underline cursor-pointer"
                      >
                        Change Email
                      </button>
                    </div>
                    <div className="relative">
                      <KeyRound className="absolute left-4 top-3.5 w-4 h-4 text-neutral-400" />
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        autoComplete="one-time-code"
                        required
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                        placeholder="123456"
                        className="w-full bg-[#FAFAF7] border border-[#2D5A1E]/15 rounded-2xl px-4 py-3 pl-11 text-sm font-mono tracking-widest text-[#172B15] placeholder:text-neutral-400 focus:outline-none focus:border-[#639E1F] transition-colors"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || otpCode.length < 6}
                    className="w-full py-3.5 rounded-2xl bg-[#172B15] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#2D5A1E] transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 shadow-xs cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <span>Verify & Access Account</span>
                    )}
                  </button>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleRequestOtp}
                      className="text-xs text-neutral-500 hover:text-[#2D5A1E] underline font-medium cursor-pointer"
                    >
                      Didn&apos;t receive code? Resend OTP
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* MODE 3: DIRECT REGISTRATION VERIFICATION DESK */}
          {authMode === "verify" && (
            <div className="space-y-4">
              {otpSuccessMsg && (
                <div className="p-3.5 rounded-2xl bg-[#8CC63F]/15 border border-[#8CC63F]/30 text-[#172B15] text-xs flex items-center space-x-2 animate-in fade-in duration-200">
                  <CheckCircle2 className="w-4 h-4 text-[#2D5A1E] shrink-0" />
                  <span>{otpSuccessMsg}</span>
                </div>
              )}

              {verifyStep === "request" ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleRequestRegistrationOtp();
                  }}
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                      Unverified Account Email *
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-3.5 w-4 h-4 text-neutral-400" />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={verifyEmail}
                        onChange={(e) => setVerifyEmail(e.target.value)}
                        placeholder="client@energymax.com"
                        className="w-full bg-[#FAFAF7] border border-[#2D5A1E]/15 rounded-2xl px-4 py-3 pl-11 text-xs text-[#172B15] placeholder:text-neutral-400 focus:outline-none focus:border-[#639E1F] transition-colors"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !verifyEmail.trim()}
                    className="w-full py-3.5 rounded-2xl bg-[#075637] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#064b35] transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 shadow-xs cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending Activation Code...</span>
                      </>
                    ) : (
                      <span>Dispatch Verification Code</span>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleConfirmRegistrationOtp} className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                        6-Digit Verification Code *
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setVerifyStep("request");
                          setVerifyCode("");
                        }}
                        className="text-[10px] font-semibold text-[#639E1F] hover:underline cursor-pointer"
                      >
                        Change Email
                      </button>
                    </div>
                    <div className="relative">
                      <KeyRound className="absolute left-4 top-3.5 w-4 h-4 text-neutral-400" />
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        autoComplete="one-time-code"
                        required
                        maxLength={6}
                        value={verifyCode}
                        onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ""))}
                        placeholder="123456"
                        className="w-full bg-[#FAFAF7] border border-[#2D5A1E]/15 rounded-2xl px-4 py-3 pl-11 text-sm font-mono tracking-widest text-[#172B15] placeholder:text-neutral-400 focus:outline-none focus:border-[#639E1F] transition-colors"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || verifyCode.length < 6}
                    className="w-full py-3.5 rounded-2xl bg-[#075637] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#064b35] transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 shadow-xs cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Activating Account...</span>
                      </>
                    ) : (
                      <span>Activate & Enter Store</span>
                    )}
                  </button>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleRequestRegistrationOtp()}
                      className="text-xs text-neutral-500 hover:text-[#2D5A1E] underline font-medium cursor-pointer"
                    >
                      Didn&apos;t receive code? Resend Code
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Registration Navigation Link */}
          <div className="pt-4 border-t border-neutral-100 flex items-center justify-between text-xs">
            <span className="text-neutral-500">First time client?</span>
            <Link
              href="/shop/auth/register"
              prefetch={false}
              className="font-bold text-[#2D5A1E] hover:text-[#639E1F] transition-colors"
            >
              Create Account →
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}

function LoginSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAFAF7] flex items-center justify-center">
      <div className="w-10 h-10 rounded-full border-2 border-[#2D5A1E]/20 border-t-[#2D5A1E] animate-spin" />
    </div>
  );
}

export default function CustomerLoginPage() {
  return (
    <Suspense fallback={<LoginSkeleton />}>
      <CustomerLoginForm />
    </Suspense>
  );
}