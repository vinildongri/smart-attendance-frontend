'use client';

import { useState } from 'react';
import { Search, Download, Activity, User, Calendar, CheckCircle, Clock, XCircle } from 'lucide-react';

interface StudentInfo {
    id: string;
    name: string;
    rollNumber: string;
}

interface AttendanceStats {
    totalDays: number;
    present: number;
    absent: number;
    late: number;
    averageAiConfidence: string;
    percentage: string;
}

interface AnalyticsResponse {
    success: boolean;
    message?: string;
    student: StudentInfo;
    stats: AttendanceStats;
}

const StudentAnalytics = () => {
    const [searchInput, setSearchInput] = useState<string>('');
    const [data, setData] = useState<AnalyticsResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchInput.trim()) {
            setError('Please enter a Roll Number');
            return;
        }

        setLoading(true);
        setError(null);
        setData(null);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/attendance/stats/${searchInput}`, {
                credentials: 'include'
            });
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Failed to fetch attendance data');
            }

            setData(result);
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

    const downloadCSV = () => {
        if (!data) return;
        const headers = ['Roll Number', 'Name', 'Total Classes', 'Present', 'Late', 'Absent', 'AI Confidence', 'Attendance %'];
        const row = [
            data.student.rollNumber, data.student.name, data.stats.totalDays,
            data.stats.present, data.stats.late, data.stats.absent,
            data.stats.averageAiConfidence, data.stats.percentage
        ];
        const csvContent = [headers.join(','), row.join(',')].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${data.student.rollNumber}_analytics.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const getDonutChartData = () => {
        const radius = 60;
        const circumference = 2 * Math.PI * radius;

        if (!data) return { pct: 0, radius, circumference, offset: circumference, color: '#f43f5e' };

        const pct = parseFloat(data.stats.percentage) || 0;
        const offset = circumference - (pct / 100) * circumference;
        const color = pct >= 75 ? '#10b981' : '#ff0033';

        return { pct, radius, circumference, offset, color };
    };

    const donut = getDonutChartData();

    return (
        <div className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto bg-slate-50 dark:bg-[#121212] transition-colors duration-200 min-h-screen">
            <div className="w-full max-w-5xl mx-auto font-sans">
                {/* Header & Search */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                    <div className="flex-1 w-full max-w-md">
                        <h2 className="mb-4 text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Student Analytics</h2>
                        <form onSubmit={handleSearch} className="flex gap-3">
                            <div className="relative w-full">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                    <Search size={18} />
                                </div>
                                <input
                                    type="text"
                                    value={searchInput}
                                    onChange={(e) => setSearchInput(e.target.value)}
                                    placeholder="Enter Roll No (e.g., 235U1A0XXX)"
                                    className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-[#1e1e1e] border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white transition-colors shadow-sm placeholder:text-slate-400 dark:placeholder:text-slate-500"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-6 py-2.5 text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-xl font-medium shadow-sm disabled:opacity-50 transition-colors whitespace-nowrap"
                            >
                                {loading ? 'Searching...' : 'Search'}
                            </button>
                        </form>
                    </div>

                    {data && (
                        <button
                            onClick={downloadCSV}
                            className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#00b84c] hover:bg-green-600 rounded-xl shadow-sm transition-colors"
                        >
                            <Download size={18} />
                            Export CSV
                        </button>
                    )}
                </div>

                {error && (
                    <div className="p-4 mb-6 text-red-600 dark:text-rose-400 bg-red-50 dark:bg-rose-500/10 rounded-xl border border-red-100 dark:border-rose-500/20 font-medium">
                        {error}
                    </div>
                )}

                {data && (
                    <div className="flex flex-col lg:flex-row gap-6 animate-fade-in">
                        {/* Left Column: Stats */}
                        <div className="flex-1 flex flex-col gap-4">
                            <div className="p-6 bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] dark:shadow-none border border-slate-200 dark:border-slate-800 transition-colors">
                                <div className="flex items-center gap-2 mb-1">
                                    <User size={16} className="text-gray-500 dark:text-slate-400" />
                                    <span className="block text-sm font-medium text-gray-500 dark:text-slate-400">Student Name</span>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">{data.student.name}</h3>
                                <p className="text-[#5a32fa] dark:text-indigo-400 font-mono text-sm mt-1">{data.student.rollNumber}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-5 bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] dark:shadow-none border border-slate-200 dark:border-slate-800 transition-colors">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Calendar size={16} className="text-gray-500 dark:text-slate-400" />
                                        <span className="block text-sm font-medium text-gray-500 dark:text-slate-400">Total Classes</span>
                                    </div>
                                    <span className="text-3xl font-extrabold text-gray-900 dark:text-white">{data.stats.totalDays}</span>
                                </div>
                                <div className="p-5 bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] dark:shadow-none border border-slate-200 dark:border-slate-800 transition-colors">
                                    <div className="flex items-center gap-2 mb-2">
                                        <CheckCircle size={16} className="text-[#00b84c]" />
                                        <span className="block text-sm font-medium text-gray-500 dark:text-slate-400">Present</span>
                                    </div>
                                    <span className="text-3xl font-extrabold text-[#00b84c]">{data.stats.present}</span>
                                </div>
                                <div className="p-5 bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] dark:shadow-none border border-slate-200 dark:border-slate-800 transition-colors">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Clock size={16} className="text-[#f59e0b]" />
                                        <span className="block text-sm font-medium text-gray-500 dark:text-slate-400">Late</span>
                                    </div>
                                    <span className="text-3xl font-extrabold text-[#f59e0b]">{data.stats.late}</span>
                                </div>
                                <div className="p-5 bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] dark:shadow-none border border-slate-200 dark:border-slate-800 transition-colors">
                                    <div className="flex items-center gap-2 mb-2">
                                        <XCircle size={16} className="text-[#ff0033]" />
                                        <span className="block text-sm font-medium text-gray-500 dark:text-slate-400">Absent</span>
                                    </div>
                                    <span className="text-3xl font-extrabold text-[#ff0033]">{data.stats.absent}</span>
                                </div>
                            </div>

                            <div className="p-6 bg-[#f0f7ff] dark:bg-blue-900/10 rounded-2xl border border-[#dbeafe] dark:border-blue-800/30 flex justify-between items-center mt-2 transition-colors">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <Activity size={16} className="text-blue-500" />
                                        <span className="block text-sm font-medium text-gray-500 dark:text-slate-400">AI Confidence</span>
                                    </div>
                                    <span className="text-xl font-bold text-gray-900 dark:text-white">{data.stats.averageAiConfidence}%</span>
                                </div>
                                <div className="text-right">
                                    <span className="block text-sm font-medium text-gray-500 dark:text-slate-400 mb-1">Overall Attendance</span>
                                    <span className={`text-3xl font-extrabold ${donut.pct >= 75 ? 'text-[#00b84c]' : 'text-[#ff0033]'}`}>
                                        {data.stats.percentage}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Donut Chart */}
                        <div className="w-full lg:w-[400px] p-8 bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] dark:shadow-none border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center transition-colors">
                            <h4 className="w-full text-left font-bold text-gray-900 dark:text-white mb-8">Overview</h4>
                            <div className="relative flex items-center justify-center mb-8">
                                <svg className="transform -rotate-90 w-48 h-48">
                                    <circle
                                        cx="96" cy="96" r={donut.radius}
                                        stroke="currentColor" strokeWidth="24" fill="transparent"
                                        className="text-gray-100 dark:text-slate-800 transition-colors"
                                    />
                                    <circle
                                        cx="96" cy="96" r={donut.radius}
                                        stroke={donut.color} strokeWidth="24" fill="transparent"
                                        strokeDasharray={donut.circumference}
                                        strokeDashoffset={donut.offset}
                                        strokeLinecap="round"
                                        className="transition-all duration-1000 ease-out"
                                    />
                                </svg>
                                <div className="absolute flex flex-col items-center justify-center">
                                    <span className="text-2xl font-bold text-[#1e293b] dark:text-white transition-colors">{data.stats.percentage}</span>
                                    <span className="text-xs text-gray-400 dark:text-slate-500 font-medium mt-1">Present</span>
                                </div>
                            </div>
                            <div className="flex gap-6 text-sm font-medium">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-[#00b84c]"></div>
                                    <span className="text-gray-500 dark:text-slate-400">Present ({data.stats.present + data.stats.late})</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-[#ff0033]"></div>
                                    <span className="text-gray-500 dark:text-slate-400">Absent ({data.stats.absent})</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentAnalytics;