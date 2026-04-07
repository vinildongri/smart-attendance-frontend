"use client";

import { useState, useEffect } from "react";
import {
  Users,
  UserCheck,
  UserX,
  TrendingUp,
  Loader2,
  AlertCircle
} from "lucide-react";

// ==========================================
// TYPES & INTERFACES
// ==========================================
interface DashboardStats {
  totalStudents: number;
  presentToday: number;
  absentToday: number;
  attendanceRate: number;
}

interface WeeklyData {
  day: string;
  count: number;
}

// ==========================================
// UTILITIES
// ==========================================
const getPast7DaysIST = (): string[] => {
  return Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
  });
};

const formatDayNameIST = (dateString: string): string => {
  const dateObj = new Date(`${dateString}T00:00:00+05:30`);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
  }).format(dateObj);
};

const Dashboard = () => {
  // ==========================================
  // STATE MANAGEMENT
  // ==========================================
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0,
    presentToday: 0,
    absentToday: 0,
    attendanceRate: 0,
  });
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // ==========================================
  // DATA FETCHING
  // ==========================================
  useEffect(() => {
    // 1. Initialize AbortController for cleanup
    const controller = new AbortController();
    const { signal } = controller;

    const fetchDashboardStats = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
        if (!baseUrl) throw new Error("Backend URL is not configured.");

        // 2. Use HttpOnly cookies (credentials: "include") - SECURE
        const options: RequestInit = {
          credentials: "include",
          signal
        };

        const past7Dates = getPast7DaysIST();
        const todayDateStr = past7Dates[6];

        // 3. Parallel fetching with proper error propagation
        const responses = await Promise.all([
          fetch(`${baseUrl}/admin/users`, options),
          fetch(`${baseUrl}/admin/attendance?date=${todayDateStr}`, options),
          ...past7Dates.map((date) =>
            fetch(`${baseUrl}/admin/attendance/export?date=${date}`, options)
          ),
        ]);

        // Check if primary requests failed
        if (!responses[0].ok || !responses[1].ok) {
          throw new Error("Failed to authenticate or fetch primary data.");
        }

        const [usersRes, presentRes, ...weeklyResponses] = responses;

        // 4. Safe Parsing
        const usersData = await usersRes.json();
        const presentData = await presentRes.json();

        const totalStudentsCount =
          usersData?.users?.length || usersData?.data?.length || 0;

        const presentCount =
          presentData?.count ||
          presentData?.attendance?.length ||
          presentData?.users?.length ||
          presentData?.data?.length ||
          (Array.isArray(presentData) ? presentData.length : 0);

        const absentCount = Math.max(0, totalStudentsCount - presentCount);
        const rate =
          totalStudentsCount > 0
            ? Math.round((presentCount / totalStudentsCount) * 100)
            : 0;

        setStats({
          totalStudents: totalStudentsCount,
          presentToday: presentCount,
          absentToday: absentCount,
          attendanceRate: rate,
        });

        // 5. Parse CSV data safely
        const parsedWeeklyData = await Promise.all(
          weeklyResponses.map(async (res, index) => {
            let count = 0;
            if (res.ok) {
              const csvText = await res.text();
              const rows = csvText.split("\n").filter((row) => row.trim().length > 0);
              count = rows.length > 0 ? rows.length - 1 : 0; // Subtract header
            }
            return {
              day: formatDayNameIST(past7Dates[index]),
              count,
            };
          })
        );

        setWeeklyData(parsedWeeklyData);
      } catch (err: any) {
        // Ignore errors caused by the component unmounting
        if (err.name === "AbortError") return;

        console.error("Dashboard Sync Error:", err);
        setError(err.message || "An unexpected error occurred while syncing data.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardStats();

    // 6. Cleanup function to abort fetch if component unmounts
    return () => {
      controller.abort();
    };
  }, []);

  const maxWeeklyAttendance = Math.max(...weeklyData.map((d) => d.count), 1);

  // ==========================================
  // RENDER
  // ==========================================
  return (
    <div className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto bg-slate-50 dark:bg-[#121212] transition-colors duration-200">
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Dashboard
          </h2>
        </div>
        {isLoading && !error && (
          <div className="flex items-center gap-2 text-sm text-blue-500 font-medium bg-blue-50 dark:bg-blue-500/10 px-3 py-1.5 rounded-full animate-pulse">
            <Loader2 size={16} className="animate-spin" />
            Syncing...
          </div>
        )}
      </div>

      {/* ERROR STATE UI */}
      {error && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 dark:bg-rose-900/20 dark:border-rose-800 rounded-xl flex items-center gap-3 text-rose-600 dark:text-rose-400">
          <AlertCircle size={20} />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
        <div className="bg-white dark:bg-[#1e1e1e] p-5 md:p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors duration-200">
          <div className="flex justify-between items-start mb-4">
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
              Total Students
            </p>
            <div className="p-2 bg-blue-50 dark:bg-blue-500/10 rounded-lg">
              <Users className="text-blue-600 dark:text-blue-400" size={20} />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-slate-800 dark:text-white">
            {stats.totalStudents}
          </h3>
        </div>

        <div className="bg-white dark:bg-[#1e1e1e] p-5 md:p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors duration-200">
          <div className="flex justify-between items-start mb-4">
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
              Present Today
            </p>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-500/10 rounded-lg">
              <UserCheck className="text-emerald-600 dark:text-emerald-400" size={20} />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-slate-800 dark:text-white">
            {stats.presentToday}
          </h3>
        </div>

        <div className="bg-white dark:bg-[#1e1e1e] p-5 md:p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors duration-200">
          <div className="flex justify-between items-start mb-4">
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
              Absent Today
            </p>
            <div className="p-2 bg-rose-50 dark:bg-rose-500/10 rounded-lg">
              <UserX className="text-rose-600 dark:text-rose-400" size={20} />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-slate-800 dark:text-white">
            {stats.absentToday}
          </h3>
        </div>

        <div className="bg-white dark:bg-[#1e1e1e] p-5 md:p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors duration-200">
          <div className="flex justify-between items-start mb-4">
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
              Attendance Rate
            </p>
            <div className="p-2 bg-amber-50 dark:bg-amber-500/10 rounded-lg">
              <TrendingUp className="text-amber-600 dark:text-amber-400" size={20} />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-slate-800 dark:text-white">
            {stats.attendanceRate}%
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 pb-8">
        <div className="bg-white dark:bg-[#1e1e1e] p-5 md:p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm lg:col-span-2 transition-colors duration-200 flex flex-col">
          <h3 className="text-slate-800 dark:text-white font-bold mb-6">
            Last 7 Days Attendance
          </h3>

          <div className="flex-1 min-h-[250px] flex items-end justify-between gap-2 md:gap-6 pt-4 pb-2 px-2">
            {isLoading && !weeklyData.length ? (
              <div className="w-full h-full flex items-center justify-center text-slate-400">
                Loading graph...
              </div>
            ) : weeklyData.length > 0 ? (
              weeklyData.map((data, idx) => (
                <div key={idx} className="flex flex-col items-center flex-1 group">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {data.count}
                  </span>
                  <div
                    className="w-full max-w-[40px] bg-blue-500 dark:bg-blue-600 rounded-t-md transition-all duration-1000 ease-out group-hover:bg-blue-400 cursor-pointer shadow-sm"
                    style={{
                      height: `${(data.count / maxWeeklyAttendance) * 200}px`,
                      minHeight: "4px",
                    }}
                  ></div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-3 font-medium">
                    {data.day}
                  </span>
                </div>
              ))
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400">
                No data available
              </div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-[#1e1e1e] p-5 md:p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors duration-200">
          <h3 className="text-slate-800 dark:text-white font-bold mb-6">
            Today's Overview
          </h3>

          <div className="h-[250px] flex flex-col items-center justify-center gap-6">
            <div className="relative w-44 h-44 rounded-full flex items-center justify-center shadow-inner dark:shadow-none bg-rose-500">
              <div
                className="absolute inset-0 rounded-full transition-all duration-1000"
                style={{
                  background: `conic-gradient(#10b981 0% ${stats.attendanceRate}%, transparent ${stats.attendanceRate}% 100%)`,
                }}
              ></div>

              <div className="absolute w-32 h-32 bg-white dark:bg-[#1e1e1e] rounded-full flex flex-col items-center justify-center transition-colors shadow-sm">
                <span className="text-3xl font-bold text-slate-800 dark:text-white">
                  {stats.attendanceRate}%
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  Present
                </span>
              </div>
            </div>

            <div className="flex gap-5 text-sm font-medium">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                Present ({stats.presentToday})
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                Absent ({stats.absentToday})
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;