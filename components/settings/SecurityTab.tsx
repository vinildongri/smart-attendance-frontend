"use client";

import { useState } from "react";
import { Lock, Shield, Save, Loader2 } from "lucide-react";

interface SecurityTabProps {
    showStatus: (type: "success" | "error", text: string) => void;
}

export default function SecurityTab({ showStatus }: SecurityTabProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [passwords, setPasswords] = useState({ oldPassword: "", password: "", confirmPassword: "" });

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();

        if (passwords.password !== passwords.confirmPassword) {
            return showStatus("error", "Passwords do not match. Please check your entries.");
        }

        setIsLoading(true);
        try {
            const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
            const response = await fetch(`${baseUrl}/password/update`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(passwords),
            });

            const data = await response.json();
            if (response.ok) {
                showStatus("success", "Password updated successfully!");
                setPasswords({ oldPassword: "", password: "", confirmPassword: "" }); // Clear fields
            } else {
                showStatus("error", data.message || "Failed to update password.");
            }
        } catch (error) {
            showStatus("error", "Network error. Could not reach the server.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleUpdatePassword} className="space-y-8 animate-in fade-in zoom-in-95 duration-300">
            <div className="mb-8">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Update Password</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Ensure your account is using a long, random password to stay secure.</p>
            </div>

            <div className="max-w-md space-y-6">
                <div>
                    <label className="block text-xs font-bold text-slate-400 mb-2 ml-1">Current Password</label>
                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="password"
                            value={passwords.oldPassword}
                            onChange={e => setPasswords({ ...passwords, oldPassword: e.target.value })}
                            placeholder="••••••••"
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-slate-700 dark:text-slate-200 transition-all font-medium"
                            required
                        />
                    </div>
                </div>

                <hr className="border-slate-100 dark:border-slate-800" />

                <div>
                    <label className="block text-xs font-bold text-slate-400 mb-2 ml-1">New Password</label>
                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="password"
                            value={passwords.password}
                            onChange={e => setPasswords({ ...passwords, password: e.target.value })}
                            placeholder="••••••••"
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-slate-700 dark:text-slate-200 transition-all font-medium"
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-400 mb-2 ml-1">Confirm New Password</label>
                    <div className="relative">
                        <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="password"
                            value={passwords.confirmPassword}
                            onChange={e => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                            placeholder="••••••••"
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-slate-700 dark:text-slate-200 transition-all font-medium"
                            required
                        />
                    </div>
                </div>
            </div>

            <div className="pt-4 flex justify-start">
                <button
                    type="submit"
                    disabled={isLoading || !passwords.oldPassword || !passwords.password}
                    className="flex items-center gap-2 px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
                >
                    {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                    Update Password
                </button>
            </div>
        </form>
    );
}