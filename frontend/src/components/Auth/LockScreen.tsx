import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, ArrowRight, LogOut, AlertCircle } from 'lucide-react';

interface LockScreenProps {
    email: string | null;
    onUnlock: (password: string) => Promise<boolean>;
    onLogout: () => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({ email, onUnlock, onLogout }) => {
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!password) return;

        setIsLoading(true);
        setError(null);

        try {
            const success = await onUnlock(password);
            if (!success) {
                setError('Incorrect password');
            }
        } catch (err) {
            setError('Failed to unlock vault');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px]"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-3xl shadow-2xl relative z-10"
            >
                <div className="flex flex-col items-center text-center">
                    <div className="w-16 h-16 bg-linear-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-500/30">
                        <Lock className="w-8 h-8 text-white" />
                    </div>

                    <h2 className="text-2xl font-bold text-white mb-2">Vault Locked</h2>
                    <p className="text-slate-300 mb-8">
                        Welcome back, <span className="font-semibold text-white">{email || 'User'}</span>
                    </p>

                    <form onSubmit={handleSubmit} className="w-full space-y-4">
                        <div className="space-y-2 text-left">
                            <label className="text-xs font-medium text-slate-400 ml-1">Master Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                                placeholder="Enter password to decrypt"
                                autoFocus
                            />
                        </div>

                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 p-3 rounded-lg border border-red-500/20"
                            >
                                <AlertCircle className="w-4 h-4" />
                                {error}
                            </motion.div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`
                                w-full bg-white text-slate-900 font-bold py-3.5 rounded-xl
                                hover:bg-slate-50 focus:ring-4 focus:ring-white/20
                                transition-all flex items-center justify-center gap-2
                                ${isLoading ? 'opacity-80 cursor-wait' : ''}
                            `}
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-slate-900/30 border-t-slate-900 rounded-full animate-spin" />
                            ) : (
                                <>Unlock Vault <ArrowRight className="w-4 h-4" /></>
                            )}
                        </button>
                    </form>

                    <button
                        onClick={onLogout}
                        className="mt-8 text-slate-400 hover:text-white text-sm flex items-center gap-2 transition-colors"
                    >
                        <LogOut className="w-4 h-4" />
                        Not you? Log out
                    </button>
                </div>
            </motion.div>
        </div>
    );
};
