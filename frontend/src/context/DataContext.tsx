import React, { createContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { WorkSession, Activity, CurrentSession } from '../types/activity';
import type { TimePerAppData, FocusTrendData } from '../types/ui';
import { useVault } from '../hooks/useVault';
import { useAuth } from '../hooks/useAuth';

interface DataContextType {
    sessions: WorkSession[];
    isLoading: boolean;
    timePerAppStats: TimePerAppData[];
    focusTrendsStats: FocusTrendData[];
    weeklyFocusScore: number;
    weeklyFocusTrend: number;
    totalTrackedTime: string;
    averageFocus: number;
    productiveDay: string;
    addActivity: (sessionTitle: string, activity: Activity) => void;
    deleteSession: (sessionId: string) => Promise<void>;
    isSessionActive: boolean;
    setIsSessionActive: (active: boolean) => void;
    refreshData: (date?: string, page?: number) => Promise<void>;
    totalCount: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
    currentPage: number;
    // Active Session Persistence
    currentSession: CurrentSession | null;
    restoreSession: (session: WorkSession) => boolean;
    setCurrentSession: React.Dispatch<React.SetStateAction<CurrentSession | null>>;
    activeDuration: number;
    setActiveDuration: React.Dispatch<React.SetStateAction<number>>;
    activityLogs: any[];
    setActivityLogs: React.Dispatch<React.SetStateAction<any[]>>;
    isTimerActive: boolean;
    setIsTimerActive: React.Dispatch<React.SetStateAction<boolean>>;
}

export const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [sessions, setSessions] = useState<WorkSession[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSessionActive, setIsSessionActive] = useState(false);
    const [totalCount, setTotalCount] = useState(0);
    const [hasNextPage, setHasNextPage] = useState(false);
    const [hasPrevPage, setHasPrevPage] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);

    // Persistence for the active session (prevents reset on navigation)
    const [currentSession, setCurrentSession] = useState<CurrentSession | null>(null);
    const [activeDuration, setActiveDuration] = useState(0);
    const [activityLogs, setActivityLogs] = useState<any[]>([]);
    const [isTimerActive, setIsTimerActive] = useState(false);
    const [weeklyFocusScore, setWeeklyFocusScore] = useState(0);
    const [weeklyFocusTrend, setWeeklyFocusTrend] = useState(0);
    const [totalTrackedTime, setTotalTrackedTime] = useState("0h 0m");
    const [averageFocus, setAverageFocus] = useState(0);
    const [productiveDay, setProductiveDay] = useState("-");
    const [timePerAppStats, setTimePerAppStats] = useState<TimePerAppData[]>([]);
    const [focusTrendsStats, setFocusTrendsStats] = useState<FocusTrendData[]>([]);

    const WEEKLY_TARGET_SECONDS = 40 * 3600; // 40 hours
    const DAILY_TARGET_SECONDS = 8 * 3600; // 8 hours

    // Global Background Timer Logic
    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        if (isTimerActive) {
            interval = setInterval(() => {
                setActiveDuration(prev => prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isTimerActive]);

    const restoreSession = useCallback((session: WorkSession) => {
        if (isSessionActive) {
            return false;
        }

        const now = new Date().toISOString();
        const restoredSession: CurrentSession = {
            title: session.title,
            activityType: session.activityType || "General Work",
            notes: session.notes || "",
            startTime: now
        };

        setCurrentSession(restoredSession);
        setActiveDuration(0);
        setIsTimerActive(true);
        setIsSessionActive(true);
        console.log("Session restored:", session.title);
        return true;
    }, [isSessionActive]);


    const { fetchSessions, deleteSession: apiDeleteSession } = useVault();
    const { encryptionKey } = useAuth();

    const refreshData = useCallback(async (date?: string, page: number = 1) => {
        if (!encryptionKey) return;

        setIsLoading(true);
        try {
            const { results, count, hasNext, hasPrev } = await fetchSessions(date, page);

            // Map backend-style sessions from vault to frontend UI types
            const mappedSessions: WorkSession[] = results.map(vs => ({
                id: vs.id || Math.random().toString(),
                title: vs.title,
                activityType: vs.activity_type || "General Work",
                notes: vs.notes || "",
                startTime: vs.start_time || vs.end_time || new Date().toISOString(),
                endTime: vs.end_time || new Date().toISOString(),
                duration: vs.duration || 0,
                isLocked: true,
                activities: (vs.steps || []).map((step: any, idx: number) => ({
                    id: `step-${vs.id}-${idx}`,
                    name: step.action || "Activity",
                    type: 'app',
                    timestamp: step.timestamp || "00:00",
                    icon: 'activity',
                    details: step.detail || ""
                }))
            }));

            setSessions(mappedSessions);
            setTotalCount(count);
            setHasNextPage(hasNext);
            setHasPrevPage(hasPrev);
            setCurrentPage(page);

            // Calculate Weekly Focus Stats
            calculateWeeklyStats(mappedSessions);
            calculateAnalytics(mappedSessions);
        } catch (error) {
            console.error("DataContext: Load failed", error);
        } finally {
            setIsLoading(false);
        }
    }, [encryptionKey, fetchSessions]);

    const calculateWeeklyStats = (allSessions: WorkSession[]) => {
        const now = new Date();
        const startOfCurrentWeek = new Date(now);
        // Set to Monday of this week
        const day = now.getDay() || 7;
        if (day !== 1) startOfCurrentWeek.setHours(-24 * (day - 1));
        startOfCurrentWeek.setHours(0, 0, 0, 0);

        const startOfLastWeek = new Date(startOfCurrentWeek);
        startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);

        const currentWeekDuration = allSessions
            .filter(s => new Date(s.startTime) >= startOfCurrentWeek)
            .reduce((acc, s) => acc + s.duration, 0);

        const lastWeekDuration = allSessions
            .filter(s => {
                const date = new Date(s.startTime);
                return date >= startOfLastWeek && date < startOfCurrentWeek;
            })
            .reduce((acc, s) => acc + s.duration, 0);

        // Score (Current Week / Target)
        const score = Math.round((currentWeekDuration / WEEKLY_TARGET_SECONDS) * 100);
        setWeeklyFocusScore(score);

        // Trend (% change from last week)
        if (lastWeekDuration === 0) {
            setWeeklyFocusTrend(currentWeekDuration > 0 ? 100 : 0);
        } else {
            const trend = Math.round(((currentWeekDuration - lastWeekDuration) / lastWeekDuration) * 100);
            setWeeklyFocusTrend(trend);
        }
    };

    const calculateAnalytics = (allSessions: WorkSession[]) => {
        // 1. Total Tracked Time
        const totalSeconds = allSessions.reduce((acc, s) => acc + s.duration, 0);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.round((totalSeconds % 3600) / 60);
        setTotalTrackedTime(`${hours}h ${minutes}m`);

        // 2. Productive Day
        const dayMap: { [key: string]: number } = {
            'Sunday': 0, 'Monday': 0, 'Tuesday': 0, 'Wednesday': 0,
            'Thursday': 0, 'Friday': 0, 'Saturday': 0
        };
        allSessions.forEach(s => {
            const dayName = new Date(s.startTime).toLocaleDateString('en-US', { weekday: 'long' });
            if (dayMap[dayName] !== undefined) dayMap[dayName] += s.duration;
        });
        const maxDay = Object.entries(dayMap).reduce((a, b) => (a[1] > b[1] ? a : b), ['-', 0]);
        setProductiveDay(maxDay[0]);

        // 3. Focus Trends (Last 7 Days)
        const last7Days: FocusTrendData[] = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            d.setHours(0, 0, 0, 0);
            const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });

            const nextD = new Date(d);
            nextD.setDate(nextD.getDate() + 1);

            const daySeconds = allSessions
                .filter(s => {
                    const st = new Date(s.startTime);
                    return st >= d && st < nextD;
                })
                .reduce((acc, s) => acc + s.duration, 0);

            last7Days.push({ day: dayLabel, focus: Math.min(100, Math.round((daySeconds / DAILY_TARGET_SECONDS) * 100)) });
        }
        setFocusTrendsStats(last7Days);

        // 4. Average Focus (from last7Days)
        const avg = Math.round(last7Days.reduce((acc, d) => acc + d.focus, 0) / 7);
        setAverageFocus(avg);

        // 5. Time per App (parsing activities)
        const appMap: { [key: string]: number } = {};
        allSessions.forEach(s => {
            if (!s.activities || s.activities.length === 0) return;

            s.activities.forEach(a => {
                // Try to get app name from details (common for our logs) or name
                // Looking for common app names or the detail itself
                let appName = a.details || a.name;

                // If it's a detail like "User returned to the app", it's not an app name.
                // But for tests and future-proofing, we'll try to find common app markers
                const commonApps = ['VS Code', 'Chrome', 'Slack', 'Terminal', 'Spotify', 'Finder', 'IntelliJ', 'Postman'];
                const foundApp = commonApps.find(app => (a.details + ' ' + a.name).includes(app));

                if (foundApp) {
                    appName = foundApp;
                } else if (appName.length > 20) {
                    // If the name is too long, it's likely a description, not an app name
                    return;
                }

                const distinctApps = Array.from(new Set(s.activities.map(act => {
                    const detailStr = act.details || "";
                    const nameStr = act.name || "";
                    const found = commonApps.find(app => (detailStr + ' ' + nameStr).includes(app));
                    return found || (detailStr.length < 20 && detailStr.length > 0 ? detailStr : null) || nameStr;
                }).filter(Boolean)));

                const share = s.duration / distinctApps.length / (s.activities.filter(act => {
                    const detailStr = act.details || "";
                    const nameStr = act.name || "";
                    const found = commonApps.find(app => (detailStr + ' ' + nameStr).includes(app));
                    const current = found || (detailStr.length < 20 && detailStr.length > 0 ? detailStr : null) || nameStr;
                    return current === appName;
                }).length);

                appMap[appName] = (appMap[appName] || 0) + share;
            });
        });

        const appStats = Object.entries(appMap)
            .map(([name, seconds]) => ({ name, hours: Number((seconds / 3600).toFixed(1)) }))
            .sort((a, b) => b.hours - a.hours)
            .slice(0, 5); // Top 5

        setTimePerAppStats(appStats.length > 0 ? appStats : []);
    };

    const deleteSession = useCallback(async (sessionId: string) => {
        if (!confirm("Are you sure you want to remove this session from your vault? It will be moved to trash.")) {
            return;
        }

        const success = await apiDeleteSession(sessionId);
        if (success) {
            setSessions(prev => prev.filter(s => s.id !== sessionId));
        } else {
            alert("Failed to delete session. Please check your connection.");
        }
    }, [apiDeleteSession]);

    // Auto-refresh when key becomes available
    useEffect(() => {
        if (encryptionKey) {
            refreshData();
        } else {
            setSessions([]);
        }
    }, [encryptionKey, refreshData]);

    const addActivity = (sessionTitle: string, activity: Activity) => {
        console.log('Adding activity:', sessionTitle, activity);
    };

    return (
        <DataContext.Provider value={{
            sessions,
            isLoading,
            timePerAppStats,
            focusTrendsStats,
            weeklyFocusScore,
            weeklyFocusTrend,
            totalTrackedTime,
            averageFocus,
            productiveDay,
            addActivity,
            deleteSession,
            isSessionActive,
            setIsSessionActive,
            refreshData,
            totalCount,
            hasNextPage,
            hasPrevPage,
            currentPage,
            currentSession,
            setCurrentSession,
            activeDuration,
            setActiveDuration,
            activityLogs,
            setActivityLogs,
            isTimerActive,
            setIsTimerActive,
            restoreSession
        }}>
            {children}
        </DataContext.Provider>
    );
};

