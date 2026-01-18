
import { motion } from 'framer-motion';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line
} from 'recharts';
import { SummaryCard } from '../../components/Common/SummaryCard';
import { Clock, TrendingUp, Calendar } from 'lucide-react';
import { useData } from '../../hooks/useData';

export function AnalyticsPage() {
    const { timePerAppStats, focusTrendsStats, totalTrackedTime, averageFocus, productiveDay } = useData();

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
        >
            <div>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 transition-colors">Analytics</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm transition-colors">Track your productivity and focus trends</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <SummaryCard
                    title="Total Tracked Time"
                    value={totalTrackedTime}
                    icon={Clock}
                    iconColor="text-blue-600"
                    iconBgColor="bg-blue-50"
                />

                <SummaryCard
                    title="Average Focus"
                    value={`${averageFocus}%`}
                    icon={TrendingUp}
                    iconColor="text-emerald-600"
                    iconBgColor="bg-emerald-50"
                />

                <SummaryCard
                    title="Most Productive Day"
                    value={productiveDay}
                    icon={Calendar}
                    iconColor="text-violet-600"
                    iconBgColor="bg-violet-50"
                />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Time per Application Chart */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-6">Time per Application</h3>
                    <div className="h-80 w-full">
                        {timePerAppStats.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={timePerAppStats}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-700" />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#64748b', fontSize: 12 }}
                                        dy={10}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#64748b', fontSize: 12 }}
                                    />
                                    <Tooltip
                                        cursor={{ fill: '#f1f5f9' }}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        itemStyle={{ color: '#3b82f6' }}
                                        labelStyle={{ color: '#64748b' }}
                                    />
                                    <Bar
                                        dataKey="hours"
                                        fill="#3b82f6"
                                        radius={[6, 6, 0, 0]}
                                        barSize={40}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-400 italic text-sm">
                                Not enough data to display application stats
                            </div>
                        )}
                    </div>
                </div>

                {/* Focus Trends Chart */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-6">Focus Trends (Last 7 Days)</h3>
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={focusTrendsStats}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-700" />
                                <XAxis
                                    dataKey="day"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                    domain={[0, 100]}
                                />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    itemStyle={{ color: '#10b981' }}
                                    labelStyle={{ color: '#64748b' }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="focus"
                                    stroke="#10b981"
                                    strokeWidth={3}
                                    dot={{ fill: '#white', stroke: '#10b981', strokeWidth: 2, r: 4 }}
                                    activeDot={{ r: 6, fill: '#10b981' }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
