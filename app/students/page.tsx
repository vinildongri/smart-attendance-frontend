"use client";

import { useState, useEffect } from "react";
import { Search, Loader2, User, Mail, Shield, BadgeCheck, XCircle } from "lucide-react";

// Define the TypeScript interface based on your JSON structure
interface Student {
    _id: string;
    name: string;
    rollNumber: string;
    email: string;
    role: string;
    isVerified: boolean;
    createdAt: string;
}

const Students = () => {
    const [students, setStudents] = useState<Student[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [error, setError] = useState("");

    // Fetch all students on page load
    useEffect(() => {
        const fetchStudents = async () => {
            try {
                // IMPORTANT: Adjust this URL if your route is exactly "/user/all-users" instead of "/users"
                const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/users`, {
                    method: "GET",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include", // Uses your HttpOnly cookie securely
                });

                const data = await response.json();

                if (response.ok) {
                    // Handle different possible array structures from your backend
                    const usersArray = data.users || data.data || data.user || [];

                    // If the backend returned a single object instead of an array, wrap it
                    const formattedArray = Array.isArray(usersArray) ? usersArray : [usersArray];

                    setStudents(formattedArray);
                } else {
                    setError(data.message || "Failed to load students.");
                }
            } catch (err) {
                console.error("Fetch Students Error:", err);
                setError("Failed to connect to the server.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchStudents();
    }, []);

    // ✨ The Search Filter Logic
    const filteredStudents = students.filter((student) => {
        const searchLower = searchTerm.toLowerCase();
        // Check if the search term matches the name OR the roll number
        return (
            (student.name && student.name.toLowerCase().includes(searchLower)) ||
            (student.rollNumber && student.rollNumber.toLowerCase().includes(searchLower))
        );
    });

    return (
        <div className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto bg-slate-50 dark:bg-[#121212] transition-colors duration-200 min-h-screen">

            {/* Header & Search Bar Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Students Directory</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage and view all registered users</p>
                </div>

                {/* The Search Bar */}
                <div className="relative w-full md:w-80">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Search size={18} />
                    </div>
                    <input
                        type="text"
                        placeholder="Search by Name or Roll No..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-[#1e1e1e] border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white transition-colors shadow-sm placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    />
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl text-center font-medium">
                    {error}
                </div>
            )}

            {/* Content Area */}
            {isLoading ? (
                // Loading State
                <div className="w-full h-64 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400">
                    <Loader2 size={32} className="animate-spin mb-4 text-blue-500" />
                    <p>Loading student database...</p>
                </div>
            ) : (
                // Data Table
                <div className="bg-white dark:bg-[#1e1e1e] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors duration-200">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                    <th className="px-6 py-4 font-medium">Student Info</th>
                                    <th className="px-6 py-4 font-medium">Roll Number</th>
                                    <th className="px-6 py-4 font-medium">Role</th>
                                    <th className="px-6 py-4 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">

                                {filteredStudents.length > 0 ? (
                                    filteredStudents.map((student) => (
                                        <tr key={student._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">

                                            {/* Column 1: Avatar + Name + Email */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold uppercase shrink-0">
                                                        {student.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-slate-900 dark:text-white">{student.name}</p>
                                                        <div className="flex items-center text-xs text-slate-500 dark:text-slate-400 mt-0.5 gap-1">
                                                            <Mail size={12} />
                                                            {student.email}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Column 2: Roll Number */}
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 uppercase tracking-wider">
                                                    {student.rollNumber}
                                                </span>
                                            </td>

                                            {/* Column 3: Role */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300 capitalize">
                                                    {student.role === 'admin' ? <Shield size={16} className="text-purple-500" /> : <User size={16} className="text-slate-400" />}
                                                    {student.role}
                                                </div>
                                            </td>

                                            {/* Column 4: Verification Status */}
                                            <td className="px-6 py-4">
                                                {student.isVerified ? (
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                                        <BadgeCheck size={14} /> Verified
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400">
                                                        <XCircle size={14} /> Pending
                                                    </span>
                                                )}
                                            </td>

                                        </tr>
                                    ))
                                ) : (
                                    // Empty State (When search yields no results)
                                    <tr>
                                        <td colSpan={4} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                                            <div className="flex flex-col items-center justify-center">
                                                <Search size={32} className="mb-3 text-slate-300 dark:text-slate-600" />
                                                <p className="text-lg font-medium text-slate-700 dark:text-slate-300">No students found</p>
                                                <p className="text-sm mt-1">We couldn't find anyone matching "{searchTerm}"</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}

                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Students;