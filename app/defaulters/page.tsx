"use client";

import { useState, useEffect, useMemo } from "react";
import {
    Search,
    AlertTriangle,
    Mail,
    Download,
    Loader2,
    ShieldCheck,
    XCircle
} from "lucide-react";

// Matches your updated backend output exactly
interface Defaulter {
    studentId: string;
    name: string;
    rollNumber: string;
    email: string;
    totalDays: number;
    presentDays: number;
    percentage: string; // e.g., "65.00%"
}

export default function DefaultersList() {
    const [defaulters, setDefaulters] = useState<Defaulter[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // --- Data Fetching ---
    useEffect(() => {
        const fetchDefaulters = async () => {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/attendance/defaulters`, {
                    credentials: "include"
                });

                const data = await response.json();

                if (response.ok) {
                    setDefaulters(data.defaulters || []);
                } else {
                    setError(data.message || "Failed to load defaulters.");
                }
            } catch (err) {
                console.error("Fetch error:", err);
                setError("Network error. Could not connect to the server.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchDefaulters();
    }, []);

    // --- Search Logic ---
    const filteredDefaulters = useMemo(() => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) return defaulters;

        return defaulters.filter(student =>
            student.name.toLowerCase().includes(query) ||
            (student.rollNumber && student.rollNumber.toLowerCase().includes(query))
        );
    }, [defaulters, searchQuery]);

    // --- CSV Export Logic ---
    const handleExportCSV = () => {
        if (defaulters.length === 0) return;

        let csvContent = "Student Name,Roll Number,Email,Total Days,Present Days,Missed Days,Percentage\n";

        defaulters.forEach(d => {
            const missedDays = d.totalDays - d.presentDays;
            // Wrap string fields in quotes to prevent CSV breaking on commas
            csvContent += `"${d.name}","${d.rollNumber || 'N/A'}","${d.email || 'N/A'}",${d.totalDays},${d.presentDays},${missedDays},"${d.percentage}"\n`;
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `Defaulters_List_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="flex-1 p-4 md:p-8 overflow-y-auto bg-slate-50 dark:bg-[#0a0a0a] min-h-screen transition-colors duration-300">

            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 rounded-lg">
                            <AlertTriangle size={24} />
                        </div>
                        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                            Defaulters List
                        </h2>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 font-medium">
                        Students falling below the mandatory <strong className="text-rose-500">75%</strong> attendance threshold.
                    </p>
                </div>

                <button
                    onClick={handleExportCSV}
                    disabled={defaulters.length === 0}
                    className="flex items-center gap-2 px-6 py-3.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-bold transition-all shadow-md active:scale-95"
                >
                    <Download size={18} />
                    Export CSV List
                </button>
            </div>

            {/* Error State */}
            {error && (
                <div className="mb-8 p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-2xl flex items-center gap-3 text-red-600 dark:text-red-400">
                    <XCircle size={20} />
                    <p className="text-sm font-medium">{error}</p>
                </div>
            )}

            {/* Main Data Container */}
            <div className="bg-white dark:bg-[#151515] rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden">

                {/* Search Bar Toolbar */}
                <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-[#151515]">
                    <div className="relative group max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-rose-500 transition-colors" size={20} />
                        <input
                            type="text"
                            placeholder="Search defaulters..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            disabled={isLoading || defaulters.length === 0}
                            className="w-full pl-12 pr-4 py-3.5 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/50 text-slate-700 dark:text-slate-200 shadow-sm transition-all disabled:opacity-50"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/80 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800">
                                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Student Info</th>
                                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Missed Classes</th>
                                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Current Rate</th>
                                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={4} className="px-8 py-32 text-center">
                                        <Loader2 className="animate-spin mx-auto text-rose-500 mb-4" size={40} />
                                        <p className="text-slate-500 dark:text-slate-400 font-medium">Scanning records for defaulters...</p>
                                    </td>
                                </tr>
                            ) : filteredDefaulters.length > 0 ? (
                                filteredDefaulters.map((student) => {
                                    // Calculate UI variables on the fly based on the new backend data
                                    const missedDays = student.totalDays - student.presentDays;
                                    const numericPercentage = parseFloat(student.percentage);

                                    return (
                                        <tr key={student.studentId} className="hover:bg-rose-50/30 dark:hover:bg-rose-900/10 transition-colors group">
                                            <td className="px-8 py-5">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-sm">
                                                        {student.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-slate-800 dark:text-slate-100">{student.name}</p>
                                                        <p className="text-xs font-mono text-slate-500 dark:text-slate-500 mt-0.5 uppercase tracking-wider">{student.rollNumber || "N/A"}</p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-8 py-5 text-center">
                                                <div className="flex flex-col items-center">
                                                    <span className="inline-flex items-center justify-center min-w-[2.5rem] px-3 py-1 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold rounded-lg border border-amber-100 dark:border-amber-500/20">
                                                        {missedDays}
                                                    </span>
                                                    <span className="text-[10px] text-slate-400 mt-1 uppercase font-bold">Out of {student.totalDays}</span>
                                                </div>
                                            </td>

                                            <td className="px-8 py-5 text-center">
                                                <div className="flex flex-col items-center gap-1.5">
                                                    <span className={`text-sm font-black px-3 py-1 rounded-full ${numericPercentage < 50
                                                            ? "bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400"
                                                            : "bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400"
                                                        }`}>
                                                        {student.percentage}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-8 py-5 text-right">
                                                <a
                                                    href={`mailto:${student.email || ''}?subject=Attendance Warning (Below 75%)&body=Dear ${student.name},%0D%0A%0D%0AYour current attendance is ${student.percentage}. You have missed ${missedDays} out of ${student.totalDays} days. Please report to the administration office immediately.`}
                                                    className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-bold transition-all shadow-sm rounded-lg border ${student.email
                                                            ? "bg-white dark:bg-[#1e1e1e] hover:bg-slate-50 dark:hover:bg-[#2a2a2a] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                                                            : "bg-slate-100 dark:bg-slate-800 text-slate-400 border-transparent cursor-not-allowed"
                                                        }`}
                                                    onClick={(e) => !student.email && e.preventDefault()}
                                                >
                                                    <Mail size={16} className={student.email ? "text-slate-400" : "text-slate-500"} />
                                                    {student.email ? "Send Warning" : "No Email"}
                                                </a>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={4} className="px-8 py-32 text-center">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-900/20 rounded-full flex items-center justify-center mb-6 border-4 border-white dark:border-[#0a0a0a] shadow-inner">
                                                <ShieldCheck size={40} className="text-emerald-500" />
                                            </div>

                                            <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-200">
                                                {searchQuery ? "No matches found" : "All Clear! No Defaulters."}
                                            </h3>

                                            <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-2 text-sm leading-relaxed">
                                                {searchQuery
                                                    ? `We couldn't find any defaulters matching "${searchQuery}".`
                                                    : "Excellent news! Every student currently has an attendance rate of 75% or higher."
                                                }
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Footer Section */}
                {!isLoading && defaulters.length > 0 && (
                    <div className="px-8 py-6 bg-slate-50/50 dark:bg-slate-900/30 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                            Total Defaulters: <span className="text-rose-600 dark:text-rose-400 font-bold">{filteredDefaulters.length}</span>
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}