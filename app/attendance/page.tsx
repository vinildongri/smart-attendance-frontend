"use client";

import { useState } from "react";
import { Upload, Camera, ScanFace, Users, CheckCircle2, Loader2 } from "lucide-react";

const Attendance = () => {
    const [files, setFiles] = useState<File[]>([]);
    const [isScanning, setIsScanning] = useState(false);
    const [presentStudents, setPresentStudents] = useState<{ name: string, rollNumber: string }[]>([]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files).slice(0, 9);
            setFiles(newFiles);
        }
    };

    const handleScan = async () => {
        if (files.length < 5 || files.length > 9) return;

        setIsScanning(true);
        setPresentStudents([]);

        try {
            const formData = new FormData();
            files.forEach((file) => {
                formData.append("photos", file);
            });

            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/attendance/mark`, {
                method: "POST",
                credentials: "include",
                body: formData,
            });

            const data = await response.json();

            if (response.ok) {
                setPresentStudents(data.recognizedStudents || []);
            } else {
                alert(data.message || "Failed to process images.");
            }
        } catch (error) {
            console.error("Scanning error:", error);
            alert("Network error. Could not reach the server.");
        } finally {
            setIsScanning(false);
        }
    };

    return (
        <div className="flex-1 p-4 md:p-8 overflow-y-auto bg-slate-50 dark:bg-[#121212] min-h-screen transition-colors duration-200">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Take Attendance</h2>
                <p className="text-slate-500 dark:text-slate-400 mt-1">Upload 5 to 9 group photos to automatically mark attendance</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-6">
                    <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-200">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-sm font-bold text-slate-800 dark:text-white">1. Upload Group Photos</h3>
                            <span className="text-xs font-medium px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full">
                                Required: 5 - 9
                            </span>
                        </div>

                        <div className="relative border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-8 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group cursor-pointer">
                            <input
                                type="file"
                                multiple
                                accept="image/jpeg, image/png"
                                onChange={handleFileChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            <Upload size={32} className="text-slate-400 dark:text-slate-500 mb-3 group-hover:text-blue-500 transition-colors" />
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 text-center">
                                {files.length > 0 ? (
                                    <span className={files.length >= 5 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}>
                                        {files.length} photo(s) selected
                                        {files.length < 5 && ` (Need ${5 - files.length} more)`}
                                    </span>
                                ) : (
                                    "Click or drag photos here"
                                )}
                            </p>
                        </div>

                        <button className="w-full mt-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center justify-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                            <Camera size={16} />
                            Use Camera
                        </button>
                    </div>

                    <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-200">
                        <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">2. Detect & Mark</h3>
                        <button
                            onClick={handleScan}
                            disabled={isScanning || files.length < 5 || files.length > 9}
                            className="w-full py-3.5 bg-sky-400 hover:bg-sky-500 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                        >
                            {isScanning ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Analyzing Faces...
                                </>
                            ) : (
                                <>
                                    <ScanFace size={18} />
                                    {files.length < 5 ? "Upload more photos to scan" : "Detect Faces & Mark Attendance"}
                                </>
                            )}
                        </button>
                    </div>
                </div>

                <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-200 min-h-[500px] flex flex-col">
                    <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-6">Attendance List</h3>
                    {isScanning ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400">
                            <div className="relative w-16 h-16 mb-4">
                                <div className="absolute inset-0 border-4 border-slate-100 dark:border-slate-800 rounded-full"></div>
                                <div className="absolute inset-0 border-4 border-sky-400 rounded-full border-t-transparent animate-spin"></div>
                                <ScanFace size={24} className="absolute inset-0 m-auto text-sky-400 animate-pulse" />
                            </div>
                            <p className="font-medium text-slate-700 dark:text-slate-300">Scanning images with AI...</p>
                            <p className="text-sm mt-1">This might take a few seconds</p>
                        </div>
                    ) : presentStudents.length > 0 ? (
                        <div className="flex-1 overflow-y-auto pr-2 space-y-3">
                            <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">
                                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Marked Present</span>
                                <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full text-sm font-bold">
                                    {presentStudents.length} Students
                                </span>
                            </div>
                            {presentStudents.map((student, idx) => (
                                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm">
                                            {student.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-800 dark:text-white">{student.name}</p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase">{student.rollNumber}</p>
                                        </div>
                                    </div>
                                    <CheckCircle2 size={18} className="text-emerald-500" />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
                            <Users size={48} className="mb-4 opacity-50" />
                            <p className="text-sm">Upload 5+ photos to detect students</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Attendance;