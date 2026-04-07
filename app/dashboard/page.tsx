"use client";

import { useState, useEffect } from "react";
import {
  Users,
  UserCheck,
  UserX,
  TrendingUp,
  Loader2
} from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    presentToday: 0,
    absentToday: 0,
    attendanceRate: 0,
  });

  const [weeklyData, setWeeklyData] = useState<{ day: string; count: number }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // ✨ IST FIX: This forces the dates to calculate in Indian time (Asia/Kolkata)
  // regardless of where your Next.js server is physically hosted.
  const getPast7DaysIST = () => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));

      // 'en-CA' cleanly formats the output to 'YYYY-MM-DD'
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(d);
    });
  };

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
        const options: RequestInit = { credentials: "include" };

        // Fetch dates locked to IST
        const past7Dates = getPast7DaysIST();

        // ✨ THE FIX: Grab today's date string from the end of the array
        const todayDateStr = past7Dates[6];

        const [usersRes, presentRes, ...weeklyResponses] = await Promise.all([
          fetch(`${baseUrl}/admin/users`, options).catch(() => null),

          // ✨ THE FIX: Attach ?date= to tell the backend we ONLY want today's data!
          fetch(`${baseUrl}/admin/attendance?date=${todayDateStr}`, options).catch(() => null),

          ...past7Dates.map(date =>
            fetch(`${baseUrl}/admin/attendance/export?date=${date}`, options).catch(() => null)
          )
        ]);

        const usersData = usersRes?.ok ? await usersRes.json() : {};
        const presentData = presentRes?.ok ? await presentRes.json() : {};

        const totalStudentsCount = usersData.users?.length || usersData.data?.length || 0;

        const presentCount =
          presentData.count ||
          presentData.attendance?.length ||
          presentData.users?.length ||
          presentData.data?.length ||
          (Array.isArray(presentData) ? presentData.length : 0);

        const absentCount = Math.max(0, totalStudentsCount - presentCount);
        const rate = totalStudentsCount > 0 ? Math.round((presentCount / totalStudentsCount) * 100) : 0;

        setStats({
          totalStudents: totalStudentsCount,
          presentToday: presentCount,
          absentToday: absentCount,
          attendanceRate: rate,
        });

        // Parse the 7-day chart data (CSV parsing)
        const parsedWeeklyData = await Promise.all(
          weeklyResponses.map(async (res, index) => {
            let count = 0;
            if (res?.ok) {
              const csvText = await res.text();
              const rows = csvText.split('\n').filter(row => row.trim().length > 0);
              count = rows.length > 0 ? rows.length - 1 : 0; // Subtract header
            }

            // IST FIX: Format the day name (Sun, Mon) using Indian time
            // We append T00:00:00+05:30 so the browser knows exactly what timezone this string is from
            const dateObj = new Date(`${past7Dates[index]}T00:00:00+05:30`);
            const dayName = new Intl.DateTimeFormat('en-US', {
              timeZone: 'Asia/Kolkata',
              weekday: 'short'
            }).format(dateObj);

            return { day: dayName, count };
          })
        );

        setWeeklyData(parsedWeeklyData);

      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  const maxWeeklyAttendance = Math.max(...weeklyData.map(d => d.count), 1);

  return (
    <div className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto bg-slate-50 dark:bg-[#121212] transition-colors duration-200">

      <div className="mb-6 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Dashboard</h2>
        </div>
        {isLoading && (
          <div className="flex items-center gap-2 text-sm text-blue-500 font-medium bg-blue-50 dark:bg-blue-500/10 px-3 py-1.5 rounded-full animate-pulse">
            <Loader2 size={16} className="animate-spin" />
            Syncing...
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
        <div className="bg-white dark:bg-[#1e1e1e] p-5 md:p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors duration-200">
          <div className="flex justify-between items-start mb-4">
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Total Students</p>
            <div className="p-2 bg-blue-50 dark:bg-blue-500/10 rounded-lg">
              <Users className="text-blue-600 dark:text-blue-400" size={20} />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-slate-800 dark:text-white">{stats.totalStudents}</h3>
        </div>

        <div className="bg-white dark:bg-[#1e1e1e] p-5 md:p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors duration-200">
          <div className="flex justify-between items-start mb-4">
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Present Today</p>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-500/10 rounded-lg">
              <UserCheck className="text-emerald-600 dark:text-emerald-400" size={20} />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-slate-800 dark:text-white">{stats.presentToday}</h3>
        </div>

        <div className="bg-white dark:bg-[#1e1e1e] p-5 md:p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors duration-200">
          <div className="flex justify-between items-start mb-4">
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Absent Today</p>
            <div className="p-2 bg-rose-50 dark:bg-rose-500/10 rounded-lg">
              <UserX className="text-rose-600 dark:text-rose-400" size={20} />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-slate-800 dark:text-white">{stats.absentToday}</h3>
        </div>

        <div className="bg-white dark:bg-[#1e1e1e] p-5 md:p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors duration-200">
          <div className="flex justify-between items-start mb-4">
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Attendance Rate</p>
            <div className="p-2 bg-amber-50 dark:bg-amber-500/10 rounded-lg">
              <TrendingUp className="text-amber-600 dark:text-amber-400" size={20} />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-slate-800 dark:text-white">{stats.attendanceRate}%</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 pb-8">

        {/* REVERTED TO BLUE GRAPH */}
        <div className="bg-white dark:bg-[#1e1e1e] p-5 md:p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm lg:col-span-2 transition-colors duration-200 flex flex-col">
          <h3 className="text-slate-800 dark:text-white font-bold mb-6">Last 7 Days Attendance</h3>

          <div className="flex-1 min-h-[250px] flex items-end justify-between gap-2 md:gap-6 pt-4 pb-2 px-2">
            {isLoading ? (
              <div className="w-full h-full flex items-center justify-center text-slate-400">Loading graph...</div>
            ) : weeklyData.length > 0 ? (
              weeklyData.map((data, idx) => (
                <div key={idx} className="flex flex-col items-center flex-1 group">
                  {/* Hover count */}
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {data.count}
                  </span>
                  {/* Blue Bar */}
                  <div
                    className="w-full max-w-[40px] bg-blue-500 dark:bg-blue-600 rounded-t-md transition-all duration-1000 ease-out group-hover:bg-blue-400 cursor-pointer shadow-sm"
                    style={{ height: `${(data.count / maxWeeklyAttendance) * 200}px`, minHeight: '4px' }}
                  ></div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-3 font-medium">{data.day}</span>
                </div>
              ))
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400">No data available</div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-[#1e1e1e] p-5 md:p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors duration-200">
          <h3 className="text-slate-800 dark:text-white font-bold mb-6">Today's Overview</h3>

          <div className="h-[250px] flex flex-col items-center justify-center gap-6">

            <div className="relative w-44 h-44 rounded-full flex items-center justify-center shadow-inner dark:shadow-none bg-rose-500">
              <div
                className="absolute inset-0 rounded-full transition-all duration-1000"
                style={{
                  background: `conic-gradient(#10b981 0% ${stats.attendanceRate}%, transparent ${stats.attendanceRate}% 100%)`
                }}
              ></div>

              <div className="absolute w-32 h-32 bg-white dark:bg-[#1e1e1e] rounded-full flex flex-col items-center justify-center transition-colors shadow-sm">
                <span className="text-3xl font-bold text-slate-800 dark:text-white">{stats.attendanceRate}%</span>
                <span className="text-xs text-slate-500 font-medium">Present</span>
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
}