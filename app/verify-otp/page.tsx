"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, KeyRound, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

function OtpForm() {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Form State
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState("");

    // Resend Timer State
    const [timer, setTimer] = useState(30); // 60 seconds cooldown
    const [canResend, setCanResend] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [resendMsg, setResendMsg] = useState({ type: "", text: "" });

    // 1. Safely extract the email from the URL
    useEffect(() => {
        const urlEmail = searchParams.get("email");
        if (urlEmail) {
            setEmail(urlEmail);
        } else {
            router.push("/signup");
        }
    }, [searchParams, router]);

    // 2. The Cooldown Timer Logic
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (timer > 0 && !canResend) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else if (timer === 0) {
            setCanResend(true);
        }
        return () => clearInterval(interval);
    }, [timer, canResend]);

    // 3. Handle Main Verification
    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSuccessMsg("");
        setResendMsg({ type: "", text: "" }); // Clear resend messages
        setIsLoading(true);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/verify-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otp }),
            });

            const data = await response.json();

            if (response.ok) {
                setSuccessMsg("Account verified successfully! Redirecting to login...");
                setTimeout(() => router.push("/login"), 2000);
            } else {
                setError(data.message || "Invalid or expired OTP. Please try again.");
            }
        } catch (err) {
            console.error("Verification Error:", err);
            setError("Failed to connect to the server.");
        } finally {
            setIsLoading(false);
        }
    };

    // 4. Handle Resend OTP
    const handleResend = async () => {
        setResendMsg({ type: "", text: "" });
        setError("");
        setIsResending(true);

        try {
            // Adjust this URL if your Node route is exactly "/resend-otp" or "/user/resend-otp"
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/resend-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            const data = await response.json();

            if (response.ok) {
                setResendMsg({ type: "success", text: "A new OTP has been sent to your email!" });
                setOtp(""); // Clear the old OTP they typed
                setTimer(30); // Restart the cooldown
                setCanResend(false); // Lock the button again
            } else {
                setResendMsg({ type: "error", text: data.message || "Failed to resend OTP." });
            }
        } catch (err) {
            console.error("Resend Error:", err);
            setResendMsg({ type: "error", text: "Network error. Please try again." });
        } finally {
            setIsResending(false);
        }
    };

    return (
        <div className="max-w-md w-full bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 my-8">
            <Link href="/signup" className="inline-flex items-center text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors mb-6">
                <ArrowLeft size={16} className="mr-1" />
                Back to Sign Up
            </Link>

            <div className="flex flex-col items-center mb-6">
                <div className="bg-emerald-500 p-3 rounded-xl text-white mb-4 shadow-lg shadow-emerald-500/30">
                    <ShieldCheck size={32} />
                </div>
                <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Verify Your Email</h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 text-center">
                    We've sent a 6-digit verification code to <br />
                    <span className="font-semibold text-slate-700 dark:text-slate-200">{email}</span>
                </p>
            </div>

            {/* Main Error/Success Messages */}
            {error && (
                <div className="mb-6 p-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm rounded-lg text-center font-medium animate-in fade-in zoom-in duration-200">
                    {error}
                </div>
            )}
            {successMsg && (
                <div className="mb-6 p-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm rounded-lg text-center font-medium animate-in fade-in zoom-in duration-200">
                    {successMsg}
                </div>
            )}

            {/* Form */}
            <form onSubmit={handleVerify} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 text-center">
                        Enter Verification Code
                    </label>
                    <div className="relative max-w-[200px] mx-auto">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <KeyRound size={18} />
                        </div>
                        <input
                            type="text"
                            maxLength={6}
                            value={otp}
                            onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, "");
                                setOtp(value);
                            }}
                            required
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white transition-colors text-center text-xl tracking-[0.5em] font-semibold"
                            placeholder="000000"
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={isLoading || otp.length < 6}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400/50 disabled:text-white/50 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                    {isLoading ? (
                        <>
                            <Loader2 size={18} className="animate-spin" />
                            Verifying...
                        </>
                    ) : (
                        "Verify Account"
                    )}
                </button>
            </form>

            {/* --- NEW: Resend OTP Section --- */}
            <div className="mt-8 text-center border-t border-slate-100 dark:border-slate-800 pt-6">
                {resendMsg.text && (
                    <p className={`text-sm mb-3 font-medium ${resendMsg.type === 'success' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {resendMsg.text}
                    </p>
                )}

                <p className="text-sm text-slate-500 dark:text-slate-400">
                    Didn't receive the code?{" "}
                    {canResend ? (
                        <button
                            type="button"
                            onClick={handleResend}
                            disabled={isResending}
                            className="text-blue-600 dark:text-blue-400 font-medium hover:underline focus:outline-none disabled:opacity-50"
                        >
                            {isResending ? "Sending..." : "Resend OTP"}
                        </button>
                    ) : (
                        <span className="text-slate-400 dark:text-slate-500 font-medium">
                            Resend in {timer}s
                        </span>
                    )}
                </p>
            </div>

        </div>
    );
}

// Wrapper for Next.js SearchParams
export default function VerifyOtpPage() {
    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-slate-950 absolute top-0 left-0 z-50 transition-colors duration-200">
            <Suspense fallback={
                <div className="flex flex-col items-center justify-center text-slate-500">
                    <Loader2 size={32} className="animate-spin mb-4 text-emerald-500" />
                    <p>Loading secure verification...</p>
                </div>
            }>
                <OtpForm />
            </Suspense>
        </div>
    );
}