import React, { useState } from 'react';
import { Play, FileText, AlignLeft } from 'lucide-react';

type Props = {
    onStart: (title: string, activityType: string, notes?: string) => void;
};

const ACTIVITY_OPTIONS = [
    { label: '💻 Coding', value: 'Coding' },
    { label: '🔍 Research', value: 'Research' },
    { label: '🎨 Design', value: 'Design' },
    { label: '📧 Meeting', value: 'Meeting' },
];

export const StartSessionCard: React.FC<Props> = ({ onStart }) => {
    const [title, setTitle] = useState('');
    const [notes, setNotes] = useState('');
    const [selectedActivity, setSelectedActivity] = useState('Coding');
    const [notesOpen, setNotesOpen] = useState(false);

    const handleStart = () => {
        if (!title.trim()) return;
        onStart(title.trim(), selectedActivity, notes.trim() || undefined);
        setTitle('');
        setNotes('');
        setNotesOpen(false);
    };

    return (
        <div className="max-w-xl w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden transition-colors duration-300">
            {/* Subtle accent line */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-blue-500 opacity-50"></div>

            <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-emerald-100 text-emerald-700 shadow-sm">
                    <Play className="w-5 h-5 fill-current" />
                </div>
                <div className="flex-1">
                    <div className="flex flex-col md:flex-row gap-4 mb-2">
                        <div className="flex-1">
                            <label className="text-sm text-slate-600 dark:text-slate-400 font-bold tracking-tight">What's the focus?</label>
                            <input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Project, task or goal..."
                                className="block w-full mt-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all shadow-sm"
                            />
                        </div>
                        <div className="w-full md:w-1/3">
                            <label className="text-sm text-slate-600 dark:text-slate-400 font-bold tracking-tight">Type</label>
                            <select
                                value={selectedActivity}
                                onChange={(e) => setSelectedActivity(e.target.value)}
                                className="block w-full mt-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all cursor-pointer appearance-none hover:bg-white dark:hover:bg-slate-700"
                            >
                                {ACTIVITY_OPTIONS.map(opt => (
                                    <option key={opt.value} value={opt.value} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 text-sm">
                            <button
                                onClick={() => setNotesOpen((s) => !s)}
                                className="inline-flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors font-medium"
                                aria-expanded={notesOpen}
                            >
                                <FileText className="w-4 h-4" />
                                <span>Add additional context</span>
                            </button>
                        </div>

                        <button
                            onClick={handleStart}
                            disabled={!title.trim()}
                            className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg ${title.trim() ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-200' : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'}`}
                        >
                            <Play className="w-4 h-4 fill-current" />
                            Start Session
                        </button>
                    </div>

                    {notesOpen && (
                        <div className="mt-4 animate-in slide-in-from-top-2 duration-300">
                            <label className="text-xs text-slate-600 dark:text-slate-400 font-bold inline-flex items-center gap-2 mb-2">
                                <AlignLeft className="w-3 h-3" /> SESSION NOTES
                            </label>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Add any additional context, goals, or links..."
                                className="w-full min-h-24 resize-y bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all shadow-sm"
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StartSessionCard;
