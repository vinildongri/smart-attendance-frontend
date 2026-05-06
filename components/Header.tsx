"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LogOut, Menu, Settings, User } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle"; // Import the component

interface HeaderProps {
    toggleSidebar: () => void;
}

const Header = ({ toggleSidebar }: HeaderProps) => {
    const router = useRouter();
    const pathname = usePathname();

    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [openProfile, setOpenProfile] = useState(false);

    useEffect(() => {
        const checkUser = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/me`, { credentials: "include" });
                if (!res.ok) return;
                const data = await res.json();
                setUser(data.user);
                setIsLoggedIn(true);
            } catch (err) {
                console.log(err);
            }
        };

        checkUser();
    }, [pathname]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (!target.closest(".profile-container")) {
                setOpenProfile(false);
            }
        };

        document.addEventListener("click", handleClickOutside);
        return () => document.removeEventListener("click", handleClickOutside);
    }, []);

    const handleLogout = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/logout`, {
                method: "GET",
                credentials: "include",
            });

            if (!res.ok) throw new Error("Logout failed");

            localStorage.removeItem("user");
            window.location.href = "/";
        } catch (error) {
            console.error(error);
        }
    };

    const getPageName = () => {
        if (pathname === "/" || pathname === "/dashboard") return "Dashboard";
        if (pathname === "/login") return "Sign In";
        if (pathname === "/signup") return "Sign Up";
        const cleanPath = pathname.replace("/", "");
        return cleanPath.charAt(0).toUpperCase() + cleanPath.slice(1);
    };

    return (
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 md:px-8 shrink-0 transition-colors">

            {/* Left */}
            <div className="flex items-center gap-4">
                <button
                    onClick={toggleSidebar}
                    className="md:hidden text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white focus:outline-none"
                >
                    <Menu size={24} />
                </button>

                <h1 className="text-xl font-bold text-slate-800 dark:text-white">
                    {getPageName()}
                </h1>
            </div>

            {/* Right */}
            <div className="flex items-center gap-2 md:gap-4">
                {!isLoggedIn ? (
                    <div className="flex gap-2 md:gap-4 items-center text-sm md:text-base ml-2">
                        <Link href="/login" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium px-2 py-2 transition-colors">
                            Sign In
                        </Link>

                        <Link href="/signup" className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-3 md:px-4 py-2 rounded-lg transition-colors shadow-sm">
                            Sign Up
                        </Link>
                    </div>
                ) : (
                    <div className="flex items-center gap-4 ml-2 profile-container relative">

                        {/* Avatar */}
                        <div
                            onClick={() => setOpenProfile(!openProfile)}
                            className="bg-blue-600 w-9 h-9 rounded-full flex items-center justify-center text-white font-bold cursor-pointer hover:bg-blue-700 transition-colors shadow-sm text-sm"
                        >
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>

                        {/* Dropdown */}
                        {openProfile && (
                            <div className="absolute right-0 top-14 w-72 bg-white dark:bg-[#1e1e1e] shadow-2xl rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 z-50">

                                {/* User Info */}
                                <div className="flex items-center gap-3 p-4 border-b border-gray-200 dark:border-gray-800">
                                    <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-lg shrink-0">
                                        {user?.name?.charAt(0).toUpperCase()}
                                    </div>

                                    <div className="flex flex-col overflow-hidden">
                                        <span className="font-semibold text-slate-900 dark:text-white truncate">
                                            {user?.name}
                                        </span>
                                        <span className="text-sm text-slate-500 truncate">
                                            {user?.email}
                                        </span>
                                    </div>
                                </div>

                                {/* Menu */}
                                <div className="flex flex-col py-2">

                                    <button
                                        onClick={() => {
                                            router.push("/settings");
                                            setOpenProfile(false);
                                        }}
                                        className="flex cursor-pointer items-center gap-3 w-full text-left px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-gray-800/80 transition-colors"
                                    >
                                        <User size={18} className="text-slate-500 dark:text-slate-400" />
                                        Your Profile
                                    </button>

                                    {/* SIMPLY CALL THE TOGGLE COMPONENT HERE */}
                                    <ThemeToggle />

                                    <button
                                        onClick={() => {
                                            router.push("/settings");
                                            setOpenProfile(false);
                                        }}
                                        className="flex items-center cursor-pointer gap-3 w-full text-left px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-gray-800/80 transition-colors"
                                    >
                                        <Settings size={18} className="text-slate-500 dark:text-slate-400" />
                                        Account Settings
                                    </button>

                                    <div className="h-px bg-gray-200 dark:bg-gray-800 my-1"></div>

                                    <button
                                        onClick={handleLogout}
                                        className="flex cursor-pointer items-center gap-3 w-full text-left ms-4 py-2 font-medium text-red-500 hover:text-red-600 transition-colors"
                                    >
                                        <LogOut size={20} strokeWidth={1.5} />
                                        Log out
                                    </button>

                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;