import React from 'react';
import { Lock, Zap, LogOut } from 'lucide-react';

import { useData } from '../../hooks/useData';

interface HeaderProps {
    onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onLogout }) => {
    const { isSessionActive } = useData();

    return (
        <header className="flex items-center justify-between py-4 px-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10 border-b border-slate-100 dark:border-slate-800 transition-colors">
            <div className="flex items-center gap-3">
                <div className="relative">
                    <div className="w-8 h-8 bg-slate-900 dark:bg-white rounded-lg flex items-center justify-center transition-colors">
                        <Zap className={`w-4 h-4 ${isSessionActive ? 'text-yellow-400 fill-current' : 'text-slate-500 dark:text-slate-400'}`} />
                    </div>
                    {/* Status Pulse */}
                    {isSessionActive && (
                        <span className="absolute -top-1 -right-1 flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-white dark:border-slate-900"></span>
                        </span>
                    )}
                </div>
                <div>
                    <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100 leading-none">ContextFlow</h1>
                    <p className={`text-[10px] font-medium tracking-wide uppercase mt-1 ${isSessionActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                        {isSessionActive ? 'System Active' : 'System Standby'}
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-2">
                <button
                    onClick={onLogout}
                    className="
                        flex items-center gap-2 px-3 py-1.5 rounded-lg 
                        text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 
                        transition-all duration-200 text-sm font-medium
                    "
                    title="Lock Vault"
                >
                    <Lock className="w-4 h-4" />
                    <span>Lock System</span>
                </button>

                <div className="w-px h-4 bg-slate-200 dark:bg-slate-800 mx-1"></div>

                <button
                    onClick={() => onLogout()}
                    className="
                        flex items-center gap-2 px-3 py-1.5 rounded-lg 
                        text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 
                        transition-all duration-200 text-sm font-medium
                    "
                    title="Sign Out"
                >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                </button>
            </div>
        </header>
    );
};
