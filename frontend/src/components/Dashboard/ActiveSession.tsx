//import React, { useEffect, useState } from 'react';
import { Clock, Pause, StopCircle, Code2, Chrome, Terminal, FolderOpen } from 'lucide-react';
import { motion } from 'framer-motion';

// Static configuration outside component to prevent recreation on every render
const APPS_CONFIG: Record<string, { icon: any, color: string }> = {
    'Code': { icon: Code2, color: 'text-blue-500 bg-blue-50' },
    'VS Code': { icon: Code2, color: 'text-blue-500 bg-blue-50' },
    'Chrome': { icon: Chrome, color: 'text-orange-500 bg-orange-50' },
    'Google Chrome': { icon: Chrome, color: 'text-orange-500 bg-orange-50' },
    'Terminal': { icon: Terminal, color: 'text-slate-600 bg-slate-100' },
    'Finder': { icon: FolderOpen, color: 'text-cyan-500 bg-cyan-50' },
    'Discord': { icon: FolderOpen, color: 'text-indigo-500 bg-indigo-50' }, // Fallback icon
    'Spotify': { icon: FolderOpen, color: 'text-green-500 bg-green-50' },
};

const getAppConfig = (name: string) => {
    return APPS_CONFIG[name] || { icon: FolderOpen, color: 'text-slate-500 bg-slate-50' };
};

export const ActiveSession: React.FC<{
    title?: string;
    seconds: number;
    isActive: boolean;
    detectedApps?: string[];
    activityLogs?: { timestamp: string; action: string; detail: string }[];
    onToggleActive: () => void;
    onStop?: () => void;
}> = ({
    title = 'Current Session',
    seconds,
    isActive,
    detectedApps = [],
    activityLogs = [],
    onToggleActive,
    onStop
}) => {
        const formatTime = (totalSeconds: number) => {
            const h = Math.floor(totalSeconds / 3600);
            const m = Math.floor((totalSeconds % 3600) / 60);
            const s = totalSeconds % 60;
            return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        };

        const handleStop = () => {
            if (onStop) onStop();
        };

        return (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden transition-colors duration-300">
                {/* Decorative background glow */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 dark:bg-blue-900/20 rounded-full blur-3xl -z-10 opacity-50"></div>

                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300">
                                Current Session
                            </span>
                            <span className="text-slate-400 dark:text-slate-500 text-xs">•</span>
                            <span className="text-slate-500 dark:text-slate-400 text-xs font-mono">ID: #8B2C1A</span>
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">{title}</h2>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="text-right">
                            <div className="text-3xl font-mono font-medium text-slate-800 dark:text-slate-100 tracking-wider">
                                {formatTime(seconds)}
                            </div>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Elapsed Time</p>
                        </div>

                        <div className="flex items-center gap-2 border-l border-slate-100 dark:border-slate-800 pl-6">
                            <button
                                onClick={onToggleActive}
                                className={`p-3 rounded-xl transition-all duration-200 ${isActive
                                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50'
                                    : 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/50'
                                    }`}
                                title={isActive ? "Pause Tracking" : "Resume Tracking"}
                            >
                                {isActive ? <Pause className="w-5 h-5 fill-current" /> : <Clock className="w-5 h-5" />}
                            </button>
                            <button
                                className="p-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/50 transition-all duration-200"
                                title="Stop Session"
                                onClick={handleStop}
                            >
                                <StopCircle className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="mt-8">
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-3">Detected Context</p>
                    <div className="flex gap-3 flex-wrap">
                        {detectedApps.length > 0 ? (
                            detectedApps.map((appName, i) => {
                                const config = getAppConfig(appName);
                                const Icon = config.icon;
                                return (
                                    <motion.div
                                        key={appName}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: i * 0.1 }}
                                        className={`
                                            flex items-center gap-2 px-3 py-2 rounded-lg 
                                            border border-transparent dark:border-slate-800 hover:border-slate-100 dark:hover:border-slate-700
                                            transition-all cursor-default ${config.color} dark:bg-opacity-20 bg-opacity-50
                                        `}
                                    >
                                        <Icon className="w-4 h-4" />
                                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{appName}</span>
                                    </motion.div>
                                );
                            })
                        ) : (
                            <span className="text-sm text-slate-400 italic">No apps detected yet...</span>
                        )}
                    </div>
                </div>

                {/* Live Activity Log Stream */}
                <div className="mt-8 border-t border-slate-100 dark:border-slate-800 pt-6">
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-4">Live Activity Stream</p>
                    <div className="space-y-4 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                        {activityLogs.length > 0 ? (
                            activityLogs.slice().reverse().map((log, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="flex gap-4 relative pl-4 border-l-2 border-slate-100 dark:border-slate-800 pb-2 last:pb-0"
                                >
                                    <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-white dark:ring-slate-900"></div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{log.action}</span>
                                            <span className="text-xs font-mono text-slate-400">{log.timestamp}</span>
                                        </div>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{log.detail}</p>
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                            <div className="text-center py-8 text-slate-400 text-sm">Waiting for activity...</div>
                        )}
                    </div>
                </div>
            </div>
        );
    };
