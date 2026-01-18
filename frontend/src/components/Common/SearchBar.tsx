import React from 'react';
import { Search } from 'lucide-react';

export const SearchBar: React.FC = () => {
    return (
        <div className="relative group w-full max-w-xl">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors duration-200" />
            </div>
            <input
                type="text"
                className="
          block w-full pl-11 pr-4 py-2.5 
          bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl
          text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500
          focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20
          shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200
        "
                placeholder="Search past activities, apps, or files..."
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <span className="text-xs text-slate-300 dark:text-slate-600 border border-slate-100 dark:border-slate-800 px-1.5 py-0.5 rounded-md">
                    ⌘K
                </span>
            </div>
        </div>
    );
};
