import React, { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../hooks/useData';
import type { CurrentSession } from '../../types/activity';
import StartSessionCard from './StartSessionCard';
import { ActiveSession } from './ActiveSession';
import { useVault } from '../../hooks/useVault';
import { useAuth } from '../../hooks/useAuth'; // import useAuth to verify vault lock state
import { Lock, ShieldCheck, Monitor, AppWindow } from 'lucide-react';
import { sanitize } from '../../utils/helpers';

export const Workspace: React.FC = () => {
    const {
        isSessionActive,
        setIsSessionActive,
        currentSession,
        setCurrentSession,
        activeDuration,
        setActiveDuration,
        activityLogs,
        setActivityLogs,
        isTimerActive,
        setIsTimerActive
    } = useData();

    const [reloginInProgress, setReloginInProgress] = useState(false);
    const [detectedApps, setDetectedApps] = useState<Set<string>>(new Set());
    const [saveError, setSaveError] = useState<string | null>(null);
    const [activeWindow, setActiveWindow] = useState<{ title: string; owner: string; icon?: string } | null>(null);



    const navigate = useNavigate();
    const { saveSession, isLoading: isSaving } = useVault();
    const { isLocked, encryptionKey } = useAuth();


    /**
     * Adds a new event to the activity logs with a synchronized timestamp.
     */
    const addLog = useCallback((action: string, detail: string) => {
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const entry = {
            timestamp,
            action: sanitize(action),
            detail: sanitize(detail)
        };

        setActivityLogs(prev => {
            // Prevent duplicate adjacent logs
            if (prev.length > 0) {
                const last = prev[prev.length - 1];
                if (last.action === entry.action && last.detail === entry.detail) {
                    return prev;
                }
            }
            return [...prev, entry];
        });
        console.debug(`[Tracking] ${action}: ${detail}`);
    }, []);

    const handleStart = useCallback((title: string, activityType: string, notes?: string) => {
        const now = new Date().toISOString();
        setCurrentSession({ title, activityType, notes, startTime: now });
        setActiveDuration(0);
        setIsTimerActive(true);
        setActivityLogs([{
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            action: "Session Started",
            detail: "Initialized tracking engine"
        }]);
        setIsSessionActive(true);

        if (window.electronAPI) {
            window.electronAPI.startTracking();
        }
    }, [setIsSessionActive, setActiveDuration, setIsTimerActive, setActivityLogs, setCurrentSession]);

    // Subscribe to active window updates from Electron
    React.useEffect(() => {
        if (window.electronAPI) {
            console.debug('Subscribing to window updates...');
            const removeListener = window.electronAPI.onWindowUpdate((data) => {
                // Determine if window changed significantly
                setActiveWindow(prev => {
                    if (!prev || prev.owner !== data.owner || prev.title !== data.title) {
                        // Only log if session is active
                        if (isSessionActive) {
                            // Check if the user is in our app (ContextFlow) or external
                            // We assume "Electron" or the app name is the owner for our app
                            // You might need to adjust 'ContextFlow' if the packaged app name differs
                            const isContextFlow = data.owner === 'ContextFlow' || data.owner === 'Electron';

                            if (isContextFlow) {
                                addLog("Active Log", "Returned to Workspace");
                            } else {
                                addLog("Switched Context", `Used ${data.owner}: ${data.title}`);
                                setDetectedApps(prevApps => {
                                    const newApps = new Set(prevApps);
                                    newApps.add(data.owner);
                                    return newApps;
                                });
                            }
                        }
                        return data;
                    }
                    return prev;
                });
            });
            return () => {
                console.debug('Cleaning up window listener');
                removeListener();
            };
            console.debug('Cleaning up window listener');
            removeListener();
        };
    }, [isSessionActive, addLog]);

    // React to component unmount or session end -> Stop tracking just in case
    React.useEffect(() => {
        return () => {
            if (window.electronAPI) {
                window.electronAPI.stopTracking();
            }
        };
    }, []);



    // Content Change Tracking: Log when workspace notes are updated (debounced)
    React.useEffect(() => {
        if (!isSessionActive || !currentSession?.notes) return;

        const timer = setTimeout(() => {
            addLog("Content Modified", "Session notes were updated");
        }, 3000);

        return () => clearTimeout(timer);
    }, [currentSession?.notes, isSessionActive, addLog]);

    const handleStop = useCallback(() => {
        console.log("Session stopped.");
    }, []);

    const handleSaveToVault = useCallback(async () => {
        if (!currentSession) return;

        // Clear previous errors
        setSaveError(null);

        // Pre-flight check: encryption key and access token
        if (!encryptionKey) {
            setSaveError('Security Error: Vault is locked. Please re-login to restore encryption key.');
            return;
        }

        const token = localStorage.getItem('access_token');
        if (!token) {
            setSaveError('Authentication missing. Please re-login before saving.');
            return;
        }

        const durationSeconds = activeDuration;

        const result = await saveSession({
            activity_type: currentSession.activityType,
            title: currentSession.title,
            notes: currentSession.notes || "",
            duration: durationSeconds,
            start_time: currentSession.startTime,
            steps: activityLogs
        });

        if (result.success) {
            if (window.electronAPI) window.electronAPI.stopTracking();
            setCurrentSession(null);
            setIsSessionActive(false);
            setActivityLogs([]); // Clear logs for next session
            setIsTimerActive(false);
            setActiveDuration(0);
            setSaveError(null);
        } else {
            if (result.error === 'no_encryption_key') {
                setSaveError('Vault is locked. Please re-login to restore your encryption key.');
            } else if (result.error === 'no_access_token') {
                setSaveError('Authentication missing. Please re-login.');
            } else {
                // Generic server error
                console.error('Save to vault failed:', result);
                setSaveError('Failed to save session. ' + (result.error || 'Check backend or key status.'));
            }
        }
    }, [currentSession, saveSession, encryptionKey, activityLogs, activeDuration, setIsSessionActive]);

    return (
        <div className="space-y-6">
            {/* Active Window Monitor */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 p-3 opacity-10">
                    <Monitor size={48} />
                </div>
                <div className="flex items-center gap-4 relative z-10">
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-blue-600 dark:text-blue-400">
                        <AppWindow size={24} />
                    </div>
                    <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-0.5">
                            Current Focus
                        </h3>
                        {activeWindow ? (
                            <div className="animate-in fade-in slide-in-from-left-2 duration-300">
                                <p className="font-bold text-slate-900 dark:text-white text-lg leading-tight">
                                    {activeWindow.owner}
                                </p>
                                <p className="text-sm text-slate-500 dark:text-slate-400 truncate max-w-md">
                                    {activeWindow.title}
                                </p>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 animate-pulse">
                                <span className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded"></span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {!isSessionActive && (
                <div className="animate-in fade-in duration-500">
                    <StartSessionCard onStart={handleStart} />
                </div>
            )}

            {isSessionActive && currentSession && (
                <div className="flex flex-col gap-6 animate-in slide-in-from-bottom-4 duration-500">
                    <ActiveSession
                        title={currentSession.title}
                        seconds={activeDuration}
                        isActive={isTimerActive}
                        detectedApps={Array.from(detectedApps)}
                        activityLogs={activityLogs}
                        onToggleActive={() => setIsTimerActive(!isTimerActive)}
                        onStop={handleStop}
                    />

                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden transition-colors duration-300">
                        {/* Subtle accent line */}
                        <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-blue-500 to-indigo-500 opacity-40"></div>

                        {/* Warning overlay shown when a session is active but the encryption key is missing */}
                        {isSessionActive && !encryptionKey && (
                            <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-6 text-center">
                                <Lock className="text-yellow-500 mb-3" size={32} />
                                <h3 className="text-white font-bold text-lg">Vault Locked</h3>
                                <p className="text-sm text-slate-300 mt-2">
                                    Your encryption key is missing from memory. Relogin to restore access and allow saving.
                                </p>

                                <div className="mt-6 flex flex-col gap-3 w-full max-w-xs">
                                    <button
                                        onClick={async () => {
                                            setReloginInProgress(true);
                                            try {
                                                navigate('/login', { replace: true });
                                            } catch (e) {
                                                console.error('Relogin failed', e);
                                                setReloginInProgress(false);
                                            }
                                        }}
                                        disabled={reloginInProgress}
                                        className="w-full px-4 py-3 bg-yellow-500 text-slate-900 rounded-xl font-bold hover:bg-yellow-400 disabled:opacity-60 transition-all shadow-lg shadow-yellow-900/40"
                                    >
                                        {reloginInProgress ? 'Redirecting...' : 'Relogin to Unlock'}
                                    </button>

                                    <button
                                        onClick={() => {
                                            setCurrentSession(null);
                                            setIsSessionActive(false);
                                        }}
                                        disabled={reloginInProgress}
                                        className="w-full px-4 py-3 bg-white/10 text-slate-200 rounded-xl font-medium hover:bg-white/20 disabled:opacity-60 transition-all border border-white/10"
                                    >
                                        Discard Session
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="flex flex-col lg:flex-row gap-6">
                            <div className="flex-1 space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">Session Details</h3>
                                    <div className="flex items-center gap-2">
                                        {encryptionKey ? (
                                            <div className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full border border-emerald-100 dark:border-emerald-800/50">
                                                <ShieldCheck className="w-3 h-3" />
                                                <span className="text-[9px] font-bold uppercase tracking-tight">Secure</span>
                                            </div>
                                        ) : (
                                            <div className="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-full border border-red-100 dark:border-red-800/50">
                                                <Lock className="w-3 h-3" />
                                                <span className="text-[9px] font-bold uppercase tracking-tight">Locked</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <textarea
                                        value={currentSession.notes || ''}
                                        onChange={(e) => setCurrentSession((prev: CurrentSession | null) => prev ? { ...prev, notes: e.target.value } : null)}
                                        placeholder="Add notes about your current progress..."
                                        className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-sm text-slate-600 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/10 dark:focus:ring-blue-400/10 focus:border-blue-500/30 dark:focus:border-blue-400/30 transition-all resize-none min-h-[80px] leading-relaxed italic placeholder-slate-400 dark:placeholder-slate-500"
                                    />
                                </div>
                            </div>

                            <div className="lg:w-72 flex flex-col justify-end">
                                {saveError && (
                                    <div className="mb-3 px-3 py-2 rounded-lg bg-red-50 border border-red-100 text-red-700 text-[11px] font-medium">
                                        ⚠️ {saveError}
                                    </div>
                                )}

                                <div className="space-y-3">
                                    <div className="text-[10px] text-blue-700 dark:text-blue-400 font-bold text-center uppercase tracking-widest bg-blue-50/50 dark:bg-blue-900/20 py-1.5 rounded-lg border border-blue-100/50 dark:border-blue-800/50">
                                        Tracking active
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={handleSaveToVault}
                                            disabled={isSaving || isLocked}
                                            className="flex-1 px-4 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all shadow-md shadow-slate-900/10 disabled:opacity-50 disabled:bg-slate-300 flex justify-center items-center gap-2 text-sm"
                                        >
                                            {isSaving ? (
                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            ) : "Save to Vault"}
                                        </button>

                                        <button
                                            onClick={() => {
                                                if (confirm("Are you sure? This session will not be saved.")) {
                                                    if (window.electronAPI) window.electronAPI.stopTracking();
                                                    setCurrentSession(null);
                                                    setIsSessionActive(false);
                                                }
                                            }}
                                            className="px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-300 transition-all text-sm"
                                            title="Discard Session"
                                        >
                                            Discard
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Workspace;