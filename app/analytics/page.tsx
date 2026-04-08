"use client";

import { useState, useEffect, useMemo } from "react";
import {
    Search,
    Users,
    CalendarDays,
    TrendingUp,
    Loader2,
    AlertCircle,
    UserCircle,
    Download // Ensure this is used
} from "lucide-react";

interface StudentStat {
    studentId: string;
    name: string;
    rollNumber: string;
    present: number;
    absent: number;
    late: number;
    percentage: number;
    percentageString: string;
}

export default function StudentAnalytics() {
    const [stats, setStats] = useState<StudentStat[]>([]);
    const [totalWorkingDays, setTotalWorkingDays] = useState(0);
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/attendance/stats`, {
                    credentials: "include"
                });
                const data = await response.json();
                if (response.ok) {
                    setStats(data.stats || []);
                    setTotalWorkingDays(data.totalWorkingDays || 0);
                } else {
                    setError(data.message || "Failed to load analytics.");
                }
            } catch (err) {
                console.error("Fetch error:", err);
                setError("Network error. Could not connect to the server.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchAnalytics();
    }, []);

    const filteredStats = useMemo(() => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) return stats;
        return stats.filter(student =>
            student.name.toLowerCase().includes(query) ||
            student.rollNumber.toLowerCase().includes(query)
        );
    }, [stats, searchQuery]);

    const averageAttendance = useMemo(() => {
        if (stats.length === 0) return 0;
        const totalPercentage = stats.reduce((acc, curr) => acc + curr.percentage, 0);
        return (totalPercentage / stats.length).toFixed(1);
    }, [stats]);

    // ✨ NEW: CSV Export Logic
    const handleDownloadCSV = () => {
        if (filteredStats.length === 0) return;

        // 1. Define CSV Headers
        const headers = ["Student Name", "Roll Number", "Total classes", "Present", "Absent", "Late", "Attendance %"];

        // 2. Map data to rows
        const rows = filteredStats.map(s => [
            `"${s.name}"`, // Wrap in quotes to handle commas in names
            s.rollNumber,
            s.present,

            s.absent,
            s.late,
            s.percentageString
        ]);

        // 3. Combine into a single string
        const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");

        // 4. Create a blob and trigger download
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `Student_Analytics_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = "hidden";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const getProgressBarColor = (percentage: number) => {
        if (percentage >= 85) return "bg-emerald-500";
        if (percentage >= 75) return "bg-blue-500";
        if (percentage >= 60) return "bg-amber-500";
        return "bg-rose-500";
    };

    return (
        <div className="flex-1 p-4 md:p-8 overflow-y-auto bg-slate-50 dark:bg-[#0a0a0a] min-h-screen transition-colors duration-300">

            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div>
                    <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                        Student Analytics
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">
                        Comprehensive overview of individual student attendance performance.
                    </p>
                </div>

                {/* ✨ NEW: Download Button */}
                <button
                    onClick={handleDownloadCSV}
                    disabled={isLoading || filteredStats.length === 0}
                    className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-[#151515] hover:bg-slate-50 dark:hover:bg-[#1e1e1e] text-slate-700 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl font-bold transition-all shadow-sm active:scale-95 disabled:opacity-50"
                >
                    <Download size={18} className="text-blue-500" />
                    Download CSV
                </button>
            </div>

            {/* Quick Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white dark:bg-[#151515] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                    <div className="p-4 bg-blue-50 dark:bg-blue-500/10 rounded-xl text-blue-600 dark:text-blue-400">
                        <Users size={28} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total Students</p>
                        <h3 className="text-2xl font-black text-slate-800 dark:text-white">{stats.length}</h3>
                    </div>
                </div>

                <div className="bg-white dark:bg-[#151515] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                    <div className="p-4 bg-purple-50 dark:bg-purple-500/10 rounded-xl text-purple-600 dark:text-purple-400">
                        <CalendarDays size={28} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Working Days</p>
                        <h3 className="text-2xl font-black text-slate-800 dark:text-white">{totalWorkingDays}</h3>
                    </div>
                </div>

                <div className="bg-white dark:bg-[#151515] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                    <div className="p-4 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl text-emerald-600 dark:text-emerald-400">
                        <TrendingUp size={28} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Class Average</p>
                        <h3 className="text-2xl font-black text-slate-800 dark:text-white">{averageAttendance}%</h3>
                    </div>
                </div>
            </div>

            {/* Error State */}
            {error && (
                <div className="mb-8 p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-2xl flex items-center gap-3 text-red-600 dark:text-red-400">
                    <AlertCircle size={20} />
                    <p className="text-sm font-medium">{error}</p>
                </div>
            )}

            {/* Main Data Container */}
            <div className="bg-white dark:bg-[#151515] rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden">

                {/* Search Bar Toolbar */}
                <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-[#151515]">
                    <div className="relative group max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                        <input
                            type="text"
                            placeholder="Search by student name or roll number..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            disabled={isLoading || stats.length === 0}
                            className="w-full pl-12 pr-4 py-3.5 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-slate-700 dark:text-slate-200 shadow-sm transition-all disabled:opacity-50"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/80 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800">
                                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Student Details</th>
                                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Present</th>
                                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Absent</th>
                                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Late</th>
                                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest w-48">Overall Attendance</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="px-8 py-32 text-center">
                                        <Loader2 className="animate-spin mx-auto text-blue-500 mb-4" size={40} />
                                        <p className="text-slate-500 dark:text-slate-400 font-medium">Crunching the numbers...</p>
                                    </td>
                                </tr>
                            ) : filteredStats.length > 0 ? (
                                filteredStats.map((student) => (
                                    <tr key={student.studentId} className="hover:bg-slate-50/80 dark:hover:bg-slate-900/40 transition-colors group">
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center font-bold text-sm shadow-inner">
                                                    {student.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800 dark:text-slate-100">{student.name}</p>
                                                    <p className="text-xs font-mono text-slate-500 dark:text-slate-500 mt-0.5 uppercase tracking-wider">{student.rollNumber}</p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-8 py-5 text-center">
                                            <span className="inline-block px-3 py-1 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold rounded-lg">
                                                {student.present}
                                            </span>
                                        </td>

                                        <td className="px-8 py-5 text-center">
                                            <span className="inline-block px-3 py-1 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold rounded-lg">
                                                {student.absent}
                                            </span>
                                        </td>

                                        <td className="px-8 py-5 text-center">
                                            <span className="inline-block px-3 py-1 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold rounded-lg">
                                                {student.late}
                                            </span>
                                        </td>

                                        <td className="px-8 py-5">
                                            <div className="flex flex-col gap-2">
                                                <div className="flex justify-between items-end">
                                                    <span className={`text-sm font-black ${student.percentage >= 75 ? "text-slate-800 dark:text-slate-200" : "text-rose-600 dark:text-rose-400"
                                                        }`}>
                                                        {student.percentageString}
                                                    </span>
                                                    {student.percentage < 75 && (
                                                        <span className="text-[10px] font-bold text-rose-500 uppercase tracking-widest bg-rose-50 dark:bg-rose-500/10 px-2 py-0.5 rounded">Defaulter</span>
                                                    )}
                                                </div>
                                                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
                                                    <div
                                                        className={`h-full rounded-full transition-all duration-1000 ${getProgressBarColor(student.percentage)}`}
                                                        style={{ width: `${student.percentage}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-8 py-32 text-center">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mb-6 shadow-inner">
                                                <UserCircle size={48} className="text-slate-300 dark:text-slate-700" />
                                            </div>
                                            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">
                                                {searchQuery ? "No matches found" : "No analytical data available"}
                                            </h3>
                                            <p className="text-slate-500 dark:text-slate-400 max-w-xs mx-auto mt-2 text-sm leading-relaxed">
                                                {searchQuery
                                                    ? `We couldn't find any students matching "${searchQuery}".`
                                                    : "There are no students or attendance records in the database yet."}
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Footer Section */}
                {!isLoading && stats.length > 0 && (
                    <div className="px-8 py-6 bg-slate-50/50 dark:bg-slate-900/30 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                            Showing <span className="text-slate-900 dark:text-slate-200 font-bold">{filteredStats.length}</span> students
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}