"use client";

import { useState } from "react";
import { User, Shield, CheckCircle2, AlertCircle } from "lucide-react";
import SecurityTab from "@/components/settings/SecurityTab";
import ProfileTab from "@/components/settings/ProfileTab";

export default function Settings() {
    const [activeTab, setActiveTab] = useState<"profile" | "security">("profile");

    // Status state managed by the parent, so toasts pop up at the top of the whole page
    const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error" | null, text: string }>({ type: null, text: "" });

    // Function to trigger toasts, passed down to children
    const showStatus = (type: "success" | "error", text: string) => {
        setStatusMsg({ type, text });
        setTimeout(() => setStatusMsg({ type: null, text: "" }), 4000);
    };

    return (
        <div className="flex-1 p-4 md:p-8 overflow-y-auto bg-slate-50 dark:bg-[#0a0a0a] min-h-screen transition-colors duration-300">

            {/* Header */}
            <div className="mb-8">
                <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Account Settings</h2>
                <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Manage your profile details and security preferences.</p>
            </div>

            <div className="max-w-5xl flex flex-col lg:flex-row gap-8">

                {/* Sidebar Navigation */}
                <div className="w-full lg:w-64 flex-shrink-0 space-y-2">
                    <button
                        onClick={() => setActiveTab("profile")}
                        className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-bold text-sm transition-all ${activeTab === "profile"
                            ? "bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-500/20"
                            : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 border border-transparent"
                            }`}
                    >
                        <User size={18} /> My Profile
                    </button>

                    <button
                        onClick={() => setActiveTab("security")}
                        className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-bold text-sm transition-all ${activeTab === "security"
                            ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/20"
                            : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 border border-transparent"
                            }`}
                    >
                        <Shield size={18} /> Security & Password
                    </button>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 bg-white dark:bg-[#151515] rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden relative min-h-[500px]">

                    {/* Status Notification Toast */}
                    {statusMsg.type && (
                        <div className={`absolute top-0 left-0 right-0 p-4 flex items-center justify-center gap-2 text-sm font-bold animate-in slide-in-from-top-4 fade-in z-10 ${statusMsg.type === "success"
                            ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-b border-emerald-100 dark:border-emerald-500/20"
                            : "bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 border-b border-red-100 dark:border-red-500/20"
                            }`}>
                            {statusMsg.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                            {statusMsg.text}
                        </div>
                    )}

                    <div className="p-8 md:p-10 mt-4">
                        {/* Render the correct child component based on the active tab */}
                        {activeTab === "profile" ? (
                            <ProfileTab showStatus={showStatus} />
                        ) : (
                            <SecurityTab showStatus={showStatus} />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}