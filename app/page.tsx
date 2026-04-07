"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ScanFace, LogIn, UserPlus } from "lucide-react";

const Home = () => {
  const router = useRouter();
  const pathname = usePathname();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/me`, { credentials: "include" });
        if (!res.ok) return;
        const data = await res.json();
        setUser(data.user);
        setIsLoggedIn(true);
      } catch (err) {
        console.log(err);
      }
    };

    checkUser();
  }, [pathname]);

  useEffect(() => {
    if (isLoggedIn) {
      router.push("/dashboard");
    }
  }, [isLoggedIn, router]);

  // Loading state with dark mode support
  if (isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
        <div className="flex flex-col items-center gap-4">
          <ScanFace className="w-10 h-10 text-blue-600 animate-pulse" />
          <p className="text-lg text-slate-500 dark:text-slate-400">Verifying session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 sm:px-6 transition-colors duration-200 relative overflow-hidden">

      {/* Optional: Subtle background glow for a modern MNC look */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-blue-500/10 dark:bg-blue-600/5 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="text-center z-10 max-w-3xl mx-auto">
        {/* Top Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium text-sm mb-8 border border-blue-200 dark:border-blue-800/50">
          <ScanFace size={16} />
          <span>Enterprise-Grade Biometrics</span>
        </div>

        {/* Main Headings */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-slate-900 dark:text-white mb-6 tracking-tight">
          Smart Attendance
        </h1>
        <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed px-4">
          AI-powered face recognition for seamless, secure, and instant workforce management. Manage your campus or office with sub-second precision.
        </p>

        {/* Call to Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full max-w-md mx-auto sm:max-w-none">
          <Link
            href="/login"
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 text-white px-8 py-3.5 rounded-xl font-medium hover:bg-blue-700 transition-all duration-200 shadow-lg shadow-blue-600/20 active:scale-95"
          >
            <LogIn size={20} />
            Sign In
          </Link>

          <Link
            href="/signup"
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 px-8 py-3.5 rounded-xl font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-all duration-200 active:scale-95"
          >
            <UserPlus size={20} />
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;