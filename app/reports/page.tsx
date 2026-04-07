"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import {
    FileDown,
    Calendar,
    Search,
    CheckCircle2,
    AlertCircle,
    Loader2,
    XCircle,
    UserCircle
} from "lucide-react";

// Industry Standard: Define precise interfaces for your data
interface AttendanceRecord {
    date: string;
    rollNumber: string;
    name: string;
    status: string;
    aiScore: number | string;
    remarks: string;
}

const Reports = () => {
    // --- State Management ---
    const [selectedDate, setSelectedDate] = useState<string>(
        new Date().toISOString().split('T')[0]
    );
    const [searchQuery, setSearchQuery] = useState("");
    const [records, setRecords] = useState<AttendanceRecord[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // --- Data Fetching ---
    const fetchAttendance = useCallback(async () => {
        if (!selectedDate) return;

        setIsLoading(true);
        setError(null);

        try {
            const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
            // format=json triggers the JSON response from your updated controller
            const response = await fetch(
                `${backendUrl}/admin/attendance/export?date=${selectedDate}&format=json`,
                { credentials: "include" }
            );

            const data = await response.json();

            if (response.ok) {
                setRecords(data.records || []);
            } else {
                // Handle 404 or other server errors gracefully
                setRecords([]);
                if (response.status !== 404) {
                    setError(data.message || "Failed to fetch records");
                }
            }
        } catch (err) {
            console.error("Fetch error:", err);
            setError("Network error. Please check your connection.");
            setRecords([]);
        } finally {
            setIsLoading(false);
        }
    }, [selectedDate]);

    // Trigger fetch on date change
    useEffect(() => {
        fetchAttendance();
    }, [fetchAttendance]);

    // --- Logic & Filtering ---
    const filteredRecords = useMemo(() => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) return records;

        return records.filter(rec =>
            rec.name.toLowerCase().includes(query) ||
            rec.rollNumber.toLowerCase().includes(query)
        );
    }, [records, searchQuery]);

    // --- Action Handlers ---
    const handleDownload = () => {
        if (records.length === 0) return;

        setIsDownloading(true);
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

        // No format=json here means the controller sends the raw CSV stream
        const downloadUrl = `${backendUrl}/admin/attendance/export?date=${selectedDate}`;

        // Industry Standard: Use window.location.href or a hidden anchor for direct downloads
        window.open(downloadUrl, "_blank");

        // UI Reset
        setTimeout(() => setIsDownloading(false), 2000);
    };

    return (
        <div className="flex-1 p-4 md:p-8 overflow-y-auto bg-slate-50 dark:bg-[#0a0a0a] min-h-screen transition-colors duration-300">

            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div>
                    <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                        Attendance Reports
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">
                        Analyze and export historical attendance logs for your institution.
                    </p>
                </div>

                <button
                    onClick={handleDownload}
                    disabled={records.length === 0 || isDownloading}
                    className="group relative flex items-center gap-3 px-8 py-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:cursor-not-allowed text-white rounded-2xl font-bold transition-all duration-200 shadow-lg shadow-emerald-500/20 active:scale-95"
                >
                    {isDownloading ? (
                        <Loader2 className="animate-spin" size={20} />
                    ) : (
                        <FileDown size={20} className="group-hover:translate-y-0.5 transition-transform" />
                    )}
                    <span>{isDownloading ? "Preparing File..." : "Export CSV"}</span>
                </button>
            </div>

            {/* Controls Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="relative group">
                    <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 ml-1">
                        Select Date
                    </label>
                    <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 bg-white dark:bg-[#151515] border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-slate-700 dark:text-slate-200 shadow-sm transition-all"
                        />
                    </div>
                </div>

                <div className="md:col-span-2 relative group">
                    <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 ml-1">
                        Search Directory
                    </label>
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                        <input
                            type="text"
                            placeholder="Find by name or roll number..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 bg-white dark:bg-[#151515] border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-slate-700 dark:text-slate-200 shadow-sm transition-all"
                        />
                    </div>
                </div>
            </div>

            {/* Error State */}
            {error && (
                <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-2xl flex items-center gap-3 text-red-600 dark:text-red-400">
                    <XCircle size={20} />
                    <p className="text-sm font-medium">{error}</p>
                </div>
            )}

            {/* Main Table Container */}
            <div className="bg-white dark:bg-[#151515] rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800">
                                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Student Info</th>
                                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Roll Number</th>
                                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Status</th>
                                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Confidence Score</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={4} className="px-8 py-24 text-center">
                                        <Loader2 className="animate-spin mx-auto text-blue-500 mb-4" size={40} />
                                        <p className="text-slate-500 dark:text-slate-400 font-medium">Synchronizing data...</p>
                                    </td>
                                </tr>
                            ) : filteredRecords.length > 0 ? (
                                filteredRecords.map((record, index) => (
                                    <tr key={`${record.rollNumber}-${index}`} className="hover:bg-slate-50/80 dark:hover:bg-slate-900/40 transition-colors group">
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-md">
                                                    {record.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800 dark:text-slate-100">{record.name}</p>
                                                    <p className="text-[10px] text-blue-500 font-bold uppercase tracking-tighter">Verified Member</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className="font-mono text-sm font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg uppercase">
                                                {record.rollNumber}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-center">
                                            <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wide border ${record.status === "Present"
                                                ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-500/20"
                                                : "bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 border-red-100 dark:border-red-500/20"
                                                }`}>
                                                {record.status === "Present" ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                                                {record.status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-center">
                                            <div className="flex flex-col items-center">
                                                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                                                    {record.aiScore}%
                                                </span>
                                                <div className="w-16 h-1 bg-slate-100 dark:bg-slate-800 rounded-full mt-1 overflow-hidden">
                                                    <div
                                                        className="h-full bg-emerald-500"
                                                        style={{ width: `${record.aiScore}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="px-8 py-32 text-center">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mb-6">
                                                <UserCircle size={48} className="text-slate-200 dark:text-slate-800" />
                                            </div>
                                            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">No records found</h3>
                                            <p className="text-slate-500 dark:text-slate-400 max-w-xs mx-auto mt-2 text-sm">
                                                We couldn't find any attendance logs for the selected date or search criteria.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Footer Section */}
                {!isLoading && records.length > 0 && (
                    <div className="px-8 py-6 bg-slate-50/50 dark:bg-slate-900/30 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                            Showing <span className="text-slate-900 dark:text-slate-200 font-bold">{filteredRecords.length}</span> results
                        </p>
                        <div className="flex gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Database Live</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Reports;