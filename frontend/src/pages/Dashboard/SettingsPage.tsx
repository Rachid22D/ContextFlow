
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Shield,
    Lock,
    Eye,
    EyeOff,
    Save,
    Download,
    Trash2,
    Plus,
    X
} from 'lucide-react';

import { useTheme } from '../../context/ThemeContext';
import { useAuthContext } from '../../context/AuthContext';
import { useVault } from '../../hooks/useVault';
import { generateSalt, deriveKey } from '../../utils/crypto';

export function SettingsPage() {
    const { theme, toggleTheme } = useTheme();
    const { encryptionKey, changePassword } = useAuthContext();
    const { fetchAllForRotation, encryptData, decryptData } = useVault();

    const [activeTab, setActiveTab] = useState<'general' | 'security' | 'privacy'>('general');

    // Security State
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isRotating, setIsRotating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const [blacklist, setBlacklist] = useState<string[]>(['Instagram', 'Twitter', 'Netflix']);
    const [newBlacklistItem, setNewBlacklistItem] = useState('');

    const handleRotateKey = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        if (!encryptionKey) {
            setError('System is locked. Unlock the vault before changing password.');
            return;
        }

        setIsRotating(true);
        setError(null);
        setSuccess(false);

        try {
            // 1. Fetch ALL sessions (raw encrypted)
            const rawSessions = await fetchAllForRotation();

            // 2. Derive NEW credentials
            const newSalt = generateSalt();
            const newKey = deriveKey(newPassword, newSalt);

            // 3. Re-encrypt all sessions
            const reencryptedSessions = rawSessions.map(s => {
                // Decrypt basics with OLD key
                const title = decryptData<string>(s.encrypted_title, encryptionKey) || "";
                const notes = s.encrypted_notes ? decryptData<string>(s.encrypted_notes, encryptionKey) : "";
                const steps = s.encrypted_steps ? decryptData<any[]>(s.encrypted_steps, encryptionKey) : [];

                // Re-encrypt with NEW key
                return {
                    id: s.id,
                    encrypted_title: encryptData(title, newKey),
                    encrypted_notes: notes ? encryptData(notes, newKey) : "",
                    encrypted_steps: steps ? encryptData(JSON.stringify(steps), newKey) : ""
                };
            });

            // 4. Send to backend
            const ok = await changePassword(newKey, newSalt, reencryptedSessions);
            if (ok) {
                setSuccess(true);
                setNewPassword('');
                setConfirmPassword('');
            } else {
                setError('Failed to update password. Please check your connection.');
            }
        } catch (err) {
            console.error('Rotation Error:', err);
            setError('An unexpected error occurred during re-encryption.');
        } finally {
            setIsRotating(false);
        }
    };

    const handleAddBlacklist = () => {
        if (newBlacklistItem.trim()) {
            setBlacklist([...blacklist, newBlacklistItem.trim()]);
            setNewBlacklistItem('');
        }
    };

    const handleRemoveBlacklist = (item: string) => {
        setBlacklist(blacklist.filter((i) => i !== item));
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
        >
            <div>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 transition-colors">Settings</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm transition-colors">Manage your preferences and security</p>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Sidebar Navigation */}
                <div className="w-full lg:w-64 shrink-0">
                    <nav className="flex lg:flex-col gap-2 bg-white dark:bg-slate-900 p-2 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
                        <button
                            onClick={() => setActiveTab('general')}
                            className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === 'general'
                                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                                }`}
                        >
                            <Shield size={18} />
                            General
                        </button>
                        <button
                            onClick={() => setActiveTab('security')}
                            className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === 'security'
                                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                                }`}
                        >
                            <Lock size={18} />
                            Security
                        </button>
                        <button
                            onClick={() => setActiveTab('privacy')}
                            className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === 'privacy'
                                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                                }`}
                        >
                            <EyeOff size={18} />
                            Privacy & Data
                        </button>
                    </nav>
                </div>

                {/* Content Area */}
                <div className="flex-1 space-y-6">
                    {/* General Section */}
                    {activeTab === 'general' && (
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">General Preferences</h3>
                            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">Customize your workspace experience.</p>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 transition-colors">
                                    <div>
                                        <p className="font-medium text-slate-700 dark:text-slate-200">Dark Mode</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Switch between light and dark themes</p>
                                    </div>
                                    <button
                                        onClick={toggleTheme}
                                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${theme === 'dark' ? 'bg-blue-600' : 'bg-slate-200'
                                            }`}
                                    >
                                        <span
                                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${theme === 'dark' ? 'translate-x-6' : 'translate-x-1'
                                                }`}
                                        />
                                    </button>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 transition-colors">
                                    <div>
                                        <p className="font-medium text-slate-700 dark:text-slate-200">Desktop Notifications</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Get alerted when focus time ends</p>
                                    </div>
                                    <div className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600 cursor-pointer">
                                        <span className="translate-x-6 inline-block h-4 w-4 transform rounded-full bg-white transition" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Security Section */}
                    {activeTab === 'security' && (
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">Change Master Password</h3>
                            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
                                Update the password used to encrypt your data.
                                <span className="block mt-2 text-amber-600 dark:text-amber-400 font-medium">
                                    <Shield size={14} className="inline mr-1" />
                                    Your existing data will be automatically re-encrypted with the new password.
                                </span>
                            </p>

                            <form className="space-y-4 max-w-md" onSubmit={handleRotateKey}>
                                {error && (
                                    <div className="p-3 text-sm bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 rounded-lg border border-red-100 dark:border-red-900/20">
                                        {error}
                                    </div>
                                )}
                                {success && (
                                    <div className="p-3 text-sm bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-400 rounded-lg border border-emerald-100 dark:border-emerald-900/20">
                                        Password updated and data re-encrypted successfully!
                                    </div>
                                )}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">New Password</label>
                                    <div className="relative">
                                        <input
                                            type={showNewPassword ? "text" : "password"}
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            required
                                            disabled={isRotating}
                                            className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all dark:text-white disabled:opacity-50"
                                            placeholder="Enter new master password"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowNewPassword(!showNewPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                                        >
                                            {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Confirm New Password</label>
                                    <div className="relative">
                                        <input
                                            type={showConfirmPassword ? "text" : "password"}
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            required
                                            disabled={isRotating}
                                            className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all dark:text-white disabled:opacity-50"
                                            placeholder="Confirm new master password"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                                        >
                                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isRotating || !newPassword || newPassword !== confirmPassword}
                                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed group"
                                >
                                    {isRotating ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            Rotating Key & Re-encrypting Data...
                                        </>
                                    ) : (
                                        <>
                                            <Save size={18} className="group-hover:scale-110 transition-transform" />
                                            Update Master Password
                                        </>
                                    )}
                                </button>
                                {isRotating && <p className="text-[10px] text-center text-slate-400 animate-pulse">This operation may take a moment depending on your data size.</p>}
                            </form>
                        </div>
                    )}

                    {/* Privacy Section */}
                    {activeTab === 'privacy' && (
                        <div className="space-y-6">
                            {/* Blacklist Manager */}
                            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
                                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">App Blacklist</h3>
                                <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">Add applications or windows to ignore during focus tracking.</p>

                                <div className="flex gap-2 mb-4">
                                    <input
                                        type="text"
                                        value={newBlacklistItem}
                                        onChange={(e) => setNewBlacklistItem(e.target.value)}
                                        placeholder="e.g. Netflix, Game.exe"
                                        className="flex-1 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
                                        onKeyDown={(e) => e.key === 'Enter' && handleAddBlacklist()}
                                    />
                                    <button
                                        onClick={handleAddBlacklist}
                                        className="bg-slate-900 dark:bg-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 text-white px-4 py-2 rounded-lg transition-colors"
                                    >
                                        <Plus size={20} />
                                    </button>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    {blacklist.map((item) => (
                                        <span key={item} className="flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full text-sm font-medium border border-slate-200 dark:border-slate-700">
                                            {item}
                                            <button
                                                onClick={() => handleRemoveBlacklist(item)}
                                                className="text-slate-400 hover:text-red-500 transition-colors"
                                            >
                                                <X size={14} />
                                            </button>
                                        </span>
                                    ))}
                                    {blacklist.length === 0 && (
                                        <p className="text-sm text-slate-400 italic">No apps blacklisted.</p>
                                    )}
                                </div>
                            </div>

                            {/* Data Management */}
                            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
                                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">Data Management</h3>
                                <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">Manage your encrypted data. All data is stored locally on your device.</p>

                                <div className="flex flex-col sm:flex-row gap-4">
                                    <button className="flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 px-6 py-2.5 rounded-lg font-medium transition-colors">
                                        <Download size={18} />
                                        Export Encrypted Data
                                    </button>

                                    <button className="flex items-center justify-center gap-2 bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30 px-6 py-2.5 rounded-lg font-medium transition-colors">
                                        <Trash2 size={18} />
                                        Wipe All Data
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
