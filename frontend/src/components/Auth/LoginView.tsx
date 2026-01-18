import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, ArrowRight, UserPlus, AlertTriangle, Mail, User } from 'lucide-react';

interface LoginViewProps {
    onLogin: (email: string, password: string) => Promise<boolean>;
    onRegister: (email: string, username: string, password: string) => Promise<boolean>;
    hasExistingAccount: boolean;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin, onRegister, hasExistingAccount }) => {
    // Mode defaults to 'login' if account exists, else 'signup'
    const [mode, setMode] = useState<'login' | 'signup'>(hasExistingAccount ? 'login' : 'signup');

    // Sync mode if prop changes
    useEffect(() => {
        setMode(hasExistingAccount ? 'login' : 'signup');
    }, [hasExistingAccount]);

    // Form state
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Reset form when switching modes
    useEffect(() => {
        setError('');
        setPassword('');
        setConfirmPassword('');
    }, [mode]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation
        if (!email) {
            setError('Email is required');
            return;
        }

        if (!email.includes('@')) {
            setError('Please enter a valid email address');
            return;
        }

        if (!password) {
            setError('Password is required');
            return;
        }

        if (mode === 'signup') {
            if (!username) {
                setError('Username is required');
                return;
            }
            if (username.length < 3) {
                setError('Username must be at least 3 characters');
                return;
            }
            if (password !== confirmPassword) {
                setError('Passwords do not match');
                return;
            }
            if (password.length < 4) {
                setError('Password must be at least 4 characters');
                return;
            }
        }

        setIsSubmitting(true);

        try {
            const success = mode === 'login'
                ? await onLogin(email, password)
                : await onRegister(email, username, password);

            if (!success) {
                setError(mode === 'login'
                    ? 'Invalid credentials. Please check your email and password.'
                    : 'Registration failed. Email may already be in use.');
            }
        } catch (err) {
            setError('An unexpected error occurred. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputClass = (hasError: boolean = false) => `
        w-full px-4 py-3 rounded-lg border outline-none transition-all duration-200
        ${hasError
            ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-100 bg-red-50/50'
            : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-slate-50/50'
        }
    `;

    return (
        <div className="min-h-screen w-full bg-slate-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md"
            >
                <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100 overflow-hidden relative">
                    {/* Header */}
                    <div className="flex flex-col items-center mb-8 relative z-10">
                        <motion.div
                            layout
                            className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 shadow-lg transition-colors duration-300 ${mode === 'signup' ? 'bg-indigo-600 shadow-indigo-200' : 'bg-blue-600 shadow-blue-200'
                                }`}
                        >
                            {mode === 'signup' ? <UserPlus className="w-6 h-6 text-white" /> : <Lock className="w-6 h-6 text-white" />}
                        </motion.div>
                        <motion.h1 layout className="text-2xl font-bold text-slate-800">
                            {mode === 'signup' ? 'Create Account' : 'Welcome Back'}
                        </motion.h1>
                        <motion.p layout className="text-slate-500 mt-2 text-sm text-center">
                            {mode === 'signup'
                                ? 'Set up your secure ContextFlow workspace'
                                : 'Enter your credentials to continue'}
                        </motion.p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
                        <div className="space-y-4">
                            {/* Email Input */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className={`${inputClass(!!error)} pl-10`}
                                        placeholder="you@example.com"
                                        autoFocus
                                        autoComplete="email"
                                    />
                                </div>
                            </div>

                            {/* Username Input - Only for Signup */}
                            <AnimatePresence>
                                {mode === 'signup' && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="overflow-hidden"
                                    >
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">
                                            Username
                                        </label>
                                        <div className="relative">
                                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                            <input
                                                type="text"
                                                value={username}
                                                onChange={(e) => setUsername(e.target.value)}
                                                className={`${inputClass()} pl-10`}
                                                placeholder="Choose a username"
                                                autoComplete="username"
                                            />
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Password Input */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">
                                    {mode === 'signup' ? 'Master Password' : 'Password'}
                                </label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className={inputClass(!!error)}
                                    placeholder={mode === 'signup' ? "Create a strong password..." : "Enter your password..."}
                                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                                />
                            </div>

                            {/* Confirm Password & Warning - Only for Signup */}
                            <AnimatePresence>
                                {mode === 'signup' && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="overflow-hidden space-y-4"
                                    >
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">
                                                Confirm Password
                                            </label>
                                            <input
                                                type="password"
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                className={inputClass()}
                                                placeholder="Repeat password..."
                                                autoComplete="new-password"
                                            />
                                        </div>

                                        <div className="p-3 bg-amber-50 rounded-lg border border-amber-100 flex gap-3">
                                            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                                            <p className="text-xs text-amber-700 leading-relaxed">
                                                <strong>Warning:</strong> This password is your encryption key.
                                                If you forget it, your data cannot be recovered.
                                            </p>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Error Message */}
                        <AnimatePresence>
                            {error && (
                                <motion.p
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    className="text-red-500 text-xs pl-1 font-medium"
                                >
                                    {error}
                                </motion.p>
                            )}
                        </AnimatePresence>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className={`
                                w-full text-white font-medium py-3 rounded-lg
                                transition-all duration-200 flex items-center justify-center space-x-2
                                disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-[0.98]
                                ${mode === 'signup'
                                    ? 'bg-indigo-600 hover:bg-indigo-700'
                                    : 'bg-slate-900 hover:bg-slate-800'}
                            `}
                        >
                            {isSubmitting ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <span>{mode === 'signup' ? 'Create Account' : 'Sign In'}</span>
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>

                        {/* Mode Toggle */}
                        <div className="text-center pt-2">
                            <button
                                type="button"
                                onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                                className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
                            >
                                {mode === 'login'
                                    ? "Don't have an account? Create one"
                                    : "Already have an account? Sign in"}
                            </button>
                        </div>
                    </form>
                </div>
            </motion.div>
        </div>
    );
};
