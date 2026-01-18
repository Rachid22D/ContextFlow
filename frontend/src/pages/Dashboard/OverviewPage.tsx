
import { motion } from 'framer-motion';
import { SearchBar } from '../../components/Common/SearchBar';
import Workspace from '../../components/Dashboard/Workspace';
import { ActivityTimeline } from '../../components/Dashboard/ActivityTimeline';
import { SummaryCard } from '../../components/Common/SummaryCard';
import { TrendingUp } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useData } from '../../hooks/useData';

export function OverviewPage() {
    const { user } = useAuth();
    const { weeklyFocusScore, weeklyFocusTrend } = useData();

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
        >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 transition-colors">Workspace</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm transition-colors">Welcome back, {user?.username || 'User'}</p>
                </div>
                <div className="w-full md:w-96">
                    <SearchBar />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <section>
                        <Workspace />
                    </section>

                    <section>
                        <ActivityTimeline />
                    </section>
                </div>

                <div className="space-y-6">
                    <SummaryCard
                        title="Weekly Focus"
                        value={`${weeklyFocusScore}%`}
                        icon={TrendingUp}
                        iconColor="text-white"
                        iconBgColor="bg-white/10"
                        className="bg-slate-900 border-none text-white lg:text-center"
                        trend={{ value: weeklyFocusTrend, label: "from last week" }}
                    />
                </div>
            </div>
        </motion.div>
    );
}
