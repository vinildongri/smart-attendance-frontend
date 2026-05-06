"use client";

import { useState, useEffect } from "react";
import { User, Mail, Hash, Save, Loader2 } from "lucide-react";

interface ProfileTabProps {
    showStatus: (type: "success" | "error", text: string) => void;
}

export default function ProfileTab({ showStatus }: ProfileTabProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [profileData, setProfileData] = useState({ name: "", email: "", rollNumber: "" });

    // Fetch initial data
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
                const response = await fetch(`${baseUrl}/me`, { credentials: "include" });
                const data = await response.json();

                if (response.ok && data.user) {
                    setProfileData({
                        name: data.user.name || "",
                        email: data.user.email || "",
                        rollNumber: data.user.rollNumber || ""
                    });
                }
            } catch (error) {
                console.error("Failed to load profile", error);
            }
        };
        fetchProfile();
    }, []);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
            const response = await fetch(`${baseUrl}/me/update`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(profileData),
            });

            const data = await response.json();
            if (response.ok) {
                showStatus("success", "Profile details updated successfully.");
            } else {
                showStatus("error", data.message || "Failed to update profile.");
            }
        } catch (error) {
            showStatus("error", "Network error. Could not reach the server.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleUpdateProfile} className="space-y-8 animate-in fade-in zoom-in-95 duration-300">
            <div className="flex items-center gap-6 pb-8 border-b border-slate-100 dark:border-slate-800">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                    {profileData.name ? profileData.name.charAt(0).toUpperCase() : <User size={32} />}
                </div>
                <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">{profileData.name || "Your Name"}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-mono uppercase mt-1">{profileData.rollNumber || "Admin"}</p>
                </div>
            </div>

            <div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-4 uppercase tracking-widest">Personal Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-xs font-bold text-slate-400 mb-2 ml-1">Full Name</label>
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                value={profileData.name}
                                onChange={e => setProfileData({ ...profileData, name: e.target.value })}
                                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-slate-700 dark:text-slate-200 transition-all font-medium"
                                required
                            />
                        </div>
                    </div>

                    <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-slate-400 mb-2 ml-1">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="email"
                                value={profileData.email}
                                onChange={e => setProfileData({ ...profileData, email: e.target.value })}
                                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-slate-700 dark:text-slate-200 transition-all font-medium"
                                required
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="pt-4 flex justify-end">
                <button
                    type="submit"
                    disabled={isLoading}
                    className="flex items-center cursor-pointer gap-2 px-8 py-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20 active:scale-95"
                >
                    {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                    Update Profile
                </button>
            </div>
        </form>
    );
}