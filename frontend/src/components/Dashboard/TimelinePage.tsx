import React, { useState, useEffect } from 'react';
import {
    Calendar as CalendarIcon,
    Clock,
    Trash2,
    Download,
    ChevronDown,
    ChevronRight,

    Code2,
    Chrome,
    Terminal,
    FileText,
    PlayCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import type { Activity } from '../../types';
import { useData } from '../../hooks/useData';

export const TimelinePage: React.FC = () => {
    const {
        sessions,
        deleteSession,
        isLoading,
        refreshData,
        hasNextPage,
        hasPrevPage,
        currentPage,
        totalCount,
        restoreSession
    } = useData();
    const navigate = useNavigate();
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

    useEffect(() => {
        refreshData(selectedDate, 1); // Reset to page 1 on date change
    }, [selectedDate, refreshData]);

    const handlePageChange = (newPage: number) => {
        refreshData(selectedDate, newPage);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const toggleExpand = (id: string) => {
        setExpandedSessionId(expandedSessionId === id ? null : id);
    };

    const formatDuration = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;

        const parts = [];
        if (h > 0) parts.push(`${h}h`);
        if (m > 0) parts.push(`${m}m`);
        if (s > 0 || (h === 0 && m === 0)) parts.push(`${s}s`);

        return parts.join(' ');
    };

    const totalDuration = sessions.reduce((acc, session) => acc + session.duration, 0);

    // Icon helper
    const getIcon = (iconName?: string) => {
        switch (iconName) {
            case 'code': return <Code2 className="w-4 h-4 text-blue-500" />;
            case 'terminal': return <Terminal className="w-4 h-4 text-slate-600" />;
            case 'chrome': return <Chrome className="w-4 h-4 text-orange-500" />;
            case 'file': return <FileText className="w-4 h-4 text-emerald-500" />;
            default: return <Clock className="w-4 h-4 text-slate-400" />;
        }
    };

    return (
        <div className="space-y-8 pb-12">
            {/* Header / Date Picker */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Timeline</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm">
                        {selectedDate ? `Activity for ${new Date(selectedDate).toLocaleDateString()}` : 'All recorded activities'}
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setSelectedDate('')}
                        className={`text-xs font-medium px-3 py-2 rounded-lg transition-colors ${!selectedDate ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                    >
                        All Dates
                    </button>
                    <div className="relative">
                        <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                        />
                    </div>
                </div>
            </div>

            {/* Summary Card */}
            <div className="bg-linear-to-r from-slate-900 to-slate-800 rounded-2xl p-6 text-white shadow-lg">
                <div className="flex items-end justify-between">
                    <div>
                        <p className="text-slate-400 text-sm font-medium mb-1">
                            {selectedDate ? 'Daily Deep Work' : 'Total Deep Work (Page)'}
                        </p>
                        <h3 className="text-3xl font-bold">{formatDuration(totalDuration)}</h3>
                    </div>
                    <div className="text-right">
                        <p className="text-sm opacity-80 mb-1">Items Found</p>
                        <div className="text-2xl font-bold text-blue-400">
                            {totalCount}
                        </div>
                    </div>
                </div>
            </div>

            {/* Timeline Thread */}
            <div className="relative pl-8 border-l-2 border-dashed border-slate-200 dark:border-slate-700 space-y-10">
                {isLoading && (
                    <div className="flex flex-col items-center justify-center p-12 text-slate-400">
                        <div className="w-8 h-8 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin mb-4"></div>
                        <p>Decrypting vault data...</p>
                    </div>
                )}

                {!isLoading && sessions.length === 0 && (
                    <div className="text-center py-12 text-slate-400 italic">
                        {selectedDate
                            ? "No sessions found for this date in your vault."
                            : "No sessions found in your vault yet."}
                    </div>
                )}

                {sessions.map((session) => (
                    <div key={session.id} className="relative">
                        {/* Dot on line */}
                        <div className="absolute -left-10.25 top-6 w-5 h-5 bg-white border-4 border-blue-500 rounded-full"></div>

                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                            {/* Session Header */}
                            <div
                                onClick={() => toggleExpand(session.id)}
                                className="p-5 flex items-center justify-between cursor-pointer bg-slate-50/50 dark:bg-slate-800/30 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                                        <Clock className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-lg">
                                            {session.title}
                                        </h3>
                                        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                                            <span>{new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                            <span>•</span>
                                            <span>{formatDuration(session.duration)}</span>
                                            <span>•</span>
                                            <span className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                                                {session.activities.length} activities
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button
                                        className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                        title="Restore Workspace"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (restoreSession(session)) {
                                                navigate('/overview');
                                            } else {
                                                alert("Cannot restore workspace while a session is active.");
                                            }
                                        }}
                                    >
                                        <PlayCircle className="w-4 h-4" />
                                    </button>
                                    <button
                                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Delete Session"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            deleteSession(session.id);
                                        }}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                        title="Export Log"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <Download className="w-4 h-4" />
                                    </button>
                                    {expandedSessionId === session.id
                                        ? <ChevronDown className="w-5 h-5 text-slate-400" />
                                        : <ChevronRight className="w-5 h-5 text-slate-400" />
                                    }
                                </div>
                            </div>

                            {/* Expanded Details */}
                            <AnimatePresence>
                                {expandedSessionId === session.id && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                        className="border-t border-slate-100 dark:border-slate-800"
                                    >
                                        <div className="p-4 bg-slate-50/30 dark:bg-slate-900/30 space-y-1">
                                            {session.activities.map((activity: Activity) => (
                                                <div
                                                    key={activity.id}
                                                    className="flex items-center gap-4 py-2 px-3 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors group"
                                                >
                                                    <span className="text-xs font-mono text-slate-400 w-12 shrink-0">
                                                        {activity.timestamp}
                                                    </span>

                                                    <div className="w-6 h-6 flex items-center justify-center bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded shadow-sm shrink-0">
                                                        {getIcon(activity.icon)}
                                                    </div>

                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                                                                {activity.name}
                                                            </span>
                                                            <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1"></div>
                                                        </div>
                                                        {activity.details && (
                                                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5 font-mono">
                                                                {activity.details}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                ))}
            </div>

            {/* Pagination Controls */}
            {!isLoading && totalCount > 10 && (
                <div className="flex items-center justify-between pt-8 border-t border-slate-100 dark:border-slate-800">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Showing <span className="font-semibold text-slate-800 dark:text-slate-200">{sessions.length}</span> of <span className="font-semibold text-slate-800 dark:text-slate-200">{totalCount}</span> sessions
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={!hasPrevPage}
                            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Previous
                        </button>
                        <div className="flex items-center gap-1 px-3">
                            <span className="text-sm font-bold text-blue-600">{currentPage}</span>
                            <span className="text-sm text-slate-400">/</span>
                            <span className="text-sm text-slate-500">{Math.ceil(totalCount / 10)}</span>
                        </div>
                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={!hasNextPage}
                            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
