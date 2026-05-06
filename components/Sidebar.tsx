"use client";

import Link from "next/link";
import {
    LayoutDashboard, GraduationCap, Users,
    ScanFace, FileBarChart, Settings, LogOut, X,
    FileStack,
    SquareCenterlineDashedHorizontalIcon,
    TrendingUp
} from "lucide-react";

interface SidebarProps {
    isOpen: boolean;
    closeSidebar: () => void;
}

const Sidebar = ({ isOpen, closeSidebar }: SidebarProps) => {
    return (
        <>
            {/* Dark Overlay background for mobile when menu is open */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 z-40 md:hidden transition-opacity"
                    onClick={closeSidebar}
                />
            )}

            {/* The Sidebar itself */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-72 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                {/* Logo Area & Mobile Close Button */}
                <div className="p-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-500 p-2 rounded-lg text-white">
                            <ScanFace size={24} />
                        </div>
                        <div>
                            <h1 className="text-white font-bold text-lg leading-tight">Smart Attendance</h1>
                        </div>
                    </div>
                    {/* Close button (Only visible on mobile) */}
                    <button className="md:hidden text-slate-400 hover:text-white" onClick={closeSidebar}>
                        <X size={24} />
                    </button>
                </div>

                {/* Navigation Links */}
                {/* Note: We added onClick={closeSidebar} so the menu closes when you tap a link on mobile! */}
                <nav className="flex-1 px-4 py-4 space-y-2">
                    <Link href="/dashboard" onClick={closeSidebar} className="flex items-center gap-3 px-4 py-3 bg-slate-800 text-white rounded-lg transition-colors">
                        <LayoutDashboard size={20} />
                        <span className="font-medium">Dashboard</span>
                    </Link>
                    {/* <Link href="/classes" onClick={closeSidebar} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
                        <GraduationCap size={20} />
                        <span className="font-medium">Classes</span>
                    </Link> */}
                    <Link href="/students" onClick={closeSidebar} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
                        <Users size={20} />
                        <span className="font-medium">Students</span>
                    </Link>
                    <Link href="/attendance" onClick={closeSidebar} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
                        <ScanFace size={20} />
                        <span className="font-medium">Attendance</span>
                    </Link>
                    <Link href="/reports" onClick={closeSidebar} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
                        <FileBarChart size={20} />
                        <span className="font-medium">Reports</span>
                    </Link>
                    <Link href="/analytics" onClick={closeSidebar} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
                        <FileStack size={20} />
                        <span className="font-medium">All Student Analytics</span>
                    </Link>
                    <Link href="/defaulters" onClick={closeSidebar} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
                        <SquareCenterlineDashedHorizontalIcon size={20} />
                        <span className="font-medium">Attendance Bellow 75 %</span>
                    </Link>
                    <Link href="/student-analytics" onClick={closeSidebar} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
                        <TrendingUp size={20} />
                        <span className="font-medium">Student Analytics</span>
                    </Link>
                </nav>

                {/* User Profile */}
                <div className="p-4 border-t border-slate-800">
                    <div className="flex items-center gap-3 hover:bg-slate-800 p-2 rounded-lg cursor-pointer transition-colors">
                        <Link href="/settings" onClick={closeSidebar} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
                            <Settings size={20} />
                            <span className="font-medium">Settings</span>
                        </Link>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;