import React from 'react';
import type { SummaryCardProps } from '../../types/ui';

export const SummaryCard: React.FC<SummaryCardProps> = ({
    title,
    value,
    icon: Icon,
    trend,
    iconColor = 'text-blue-600',
    iconBgColor = 'bg-blue-50',
    className = ''
}) => {
    return (
        <div className={`bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors ${className}`}>
            {/* Layout when there is an icon (Analytics style) vs no icon/different layout (Overview style) */}
            {/* We will support both via conditional rendering or flexible layout. 
                For now, let's aim for the Analytics style which is more complex (Icon + Content side-by-side).
                If the user wants the centralized style (Overview), they can pass custom classes or we can add a 'variant' prop.
                Let's stick to the flexible side-by-side for now as it's the dominant pattern requested.
            */}

            <div className={`flex items-center gap-4 ${trend ? 'items-start' : ''}`}>
                <div className={`p-3 rounded-xl transition-colors ${iconBgColor} ${iconColor}`}>
                    <Icon size={24} />
                </div>
                <div className="flex-1">
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{title}</p>
                    <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{value}</h3>

                    {trend && (
                        <div className="flex items-center gap-2 mt-2">
                            <span className={`text-xs font-bold ${trend.value >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                {trend.value > 0 ? '+' : ''}{trend.value}%
                            </span>
                            {trend.label && (
                                <span className="text-xs text-slate-400 dark:text-slate-500">{trend.label}</span>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
