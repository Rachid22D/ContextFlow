import React from 'react';
import { PlayCircle, LockKeyhole, Calendar, Clock, Trash2 } from 'lucide-react';
import { useData } from '../../hooks/useData';

export const ActivityTimeline: React.FC = () => {
    const { sessions, isLoading, deleteSession, refreshData, restoreSession } = useData();


    // On mount, ensure we have the most recent data (no date filter) for the Overview
    React.useEffect(() => {
        refreshData('', 1);
    }, [refreshData]);

    const displaySessions = sessions.slice(0, 10); // Show recent 10 for overview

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

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date);
    };

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 transition-colors duration-300">
                <Calendar className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                Activity Timeline
            </h3>

            <div className="space-y-3 relative min-h-[100px]">
                {isLoading && (
                    <div className="flex items-center justify-center py-10 opacity-60">
                        <div className="w-6 h-6 border-2 border-slate-300 border-t-blue-500 rounded-full animate-spin"></div>
                    </div>
                )}

                {!isLoading && displaySessions.length === 0 && (
                    <div className="text-center py-10 text-slate-400 italic text-sm">
                        No activity recorded yet.
                    </div>
                )}

                {displaySessions.map((session) => (
                    <div
                        key={session.id}
                        className="
                        group bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 
                        hover:border-blue-200 dark:hover:border-blue-900/50 hover:shadow-md transition-all duration-200
                        flex items-center justify-between
                    "
                    >
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-slate-50 rounded-lg group-hover:bg-blue-50 transition-colors">
                                <Clock className="w-5 h-5 text-slate-400 group-hover:text-blue-500" />
                            </div>

                            <div>
                                <h4 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">{session.title}</h4>
                                <div className="flex items-center gap-3 mt-1">
                                    <span className="text-xs text-slate-500 dark:text-slate-400">{formatDate(session.startTime)}</span>
                                    <span className="text-xs text-slate-300 dark:text-slate-700">•</span>
                                    <span className="text-xs text-slate-500 dark:text-slate-400">{formatDuration(session.duration)}</span>
                                    <span className="text-xs text-slate-300 dark:text-slate-700">•</span>
                                    <div className="flex items-center gap-1">
                                        {session.activities.map((_, i) => (
                                            <div key={i} className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            {session.isLocked && (
                                <div className="flex items-center gap-1 px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded text-[10px] font-medium text-slate-400 dark:text-slate-500 border border-slate-100 dark:border-slate-800">
                                    <LockKeyhole className="w-3 h-3" />
                                    Encrypted
                                </div>
                            )}

                            <button
                                onClick={() => {
                                    if (restoreSession(session)) {
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    } else {
                                        alert("Cannot restore workspace while a session is active.");
                                    }
                                }}
                                className="
                            opacity-0 group-hover:opacity-100 fill-mode-forwards
                            flex items-center gap-2 px-3 py-1.5 
                            bg-slate-900 text-white text-xs font-medium rounded-lg
                            hover:bg-slate-800 transition-all transform active:scale-95
                        ">
                                <PlayCircle className="w-3.5 h-3.5" />
                                Restore Workspace
                            </button>

                            <button
                                onClick={() => deleteSession(session.id)}
                                className="p-1.5 text-slate-300 hover:text-red-500 rounded hover:bg-red-50 transition-colors"
                                title="Delete Session"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
