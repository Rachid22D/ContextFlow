import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import api from '../api/axios';
import type { User } from '../types/user';
import { deriveKey, generateSalt } from '../utils/crypto';
import { clearSessionData } from '../utils/sessionUtils';
import type { SaltResponse, LoginResponse } from '../types/auth';

interface AuthContextType {
    user: User | null;
    encryptionKey: string | null;
    isLocked: boolean;
    savedEmail: string | null;
    login: (email: string, password: string) => Promise<boolean>;
    register: (email: string, username: string, password: string) => Promise<boolean>;
    unlock: (password: string) => Promise<boolean>;
    logout: () => void;
    isLoading: boolean;
    hasAccount: boolean;
    changePassword: (newDerivedKey: string, newSalt: string, reencryptedSessions: any[]) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Storage Keys
const STORAGE_KEY_SALT = 'context_flow_salt';
const STORAGE_KEY_EMAIL = 'context_flow_email';
const STORAGE_KEY_ACCESS = 'access_token';
const STORAGE_KEY_REFRESH = 'refresh_token';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [encryptionKey, setEncryptionKey] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [hasAccount, setHasAccount] = useState(false);
    const [isLocked, setIsLocked] = useState(false);
    const [savedEmail, setSavedEmail] = useState<string | null>(null);

    // 1. Initialization Logic (Check for Tokens on Load)
    useEffect(() => {
        const initAuth = async () => {
            try {
                const storedEmail = localStorage.getItem(STORAGE_KEY_EMAIL);
                const accessToken = localStorage.getItem(STORAGE_KEY_ACCESS);

                if (storedEmail) setSavedEmail(storedEmail);

                if (accessToken) {
                    console.log('AuthProvider: Token found, setting state to LOCKED');
                    setHasAccount(true);
                    setIsLocked(true);

                    setUser({
                        id: 'remote-user',
                        username: storedEmail?.split('@')[0] || 'User',
                        isAuthenticated: true
                    });
                } else {
                    setHasAccount(false);
                }
            } catch (error) {
                console.error('AuthProvider: Initialization failed', error);
                localStorage.removeItem(STORAGE_KEY_ACCESS);
            } finally {
                setIsLoading(false);
            }
        };

        initAuth();
    }, []);

    // 2. Unlock Logic
    const unlock = useCallback(async (password: string): Promise<boolean> => {
        const salt = localStorage.getItem(STORAGE_KEY_SALT);

        if (!salt) {
            console.error("Unlock failed: No salt found locally.");
            return false;
        }

        try {
            const derivedKey = deriveKey(password, salt);
            setEncryptionKey(derivedKey);
            setIsLocked(false);
            return true;
        } catch {
            return false;
        }
    }, []);

    // 3. Login Logic
    const login = useCallback(async (email: string, password: string): Promise<boolean> => {
        setIsLoading(true);
        // Ensure a clean state before starting the login process
        clearSessionData();

        try {
            const saltRes = await api.post<SaltResponse>('auth/get-salt/', { email });
            const salt = saltRes.data.public_salt;
            const derivedKey = deriveKey(password, salt);

            const loginRes = await api.post<LoginResponse>('auth/login/', {
                email: email,
                password: derivedKey
            });

            const { access, refresh } = loginRes.data;

            localStorage.setItem(STORAGE_KEY_ACCESS, access);
            localStorage.setItem(STORAGE_KEY_REFRESH, refresh);
            localStorage.setItem(STORAGE_KEY_SALT, salt);
            localStorage.setItem(STORAGE_KEY_EMAIL, email);

            setEncryptionKey(derivedKey);
            setUser({ id: 'remote', username: email.split('@')[0], isAuthenticated: true });
            setSavedEmail(email);
            setHasAccount(true);
            setIsLocked(false);

            return true;
        } catch (error) {
            console.error("Login failed:", error);
            return false;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // 4. Registration Logic
    const register = useCallback(async (email: string, username: string, password: string): Promise<boolean> => {
        setIsLoading(true);
        try {
            const salt = generateSalt();
            const derivedKey = deriveKey(password, salt);

            await api.post('auth/register/', {
                email,
                username,
                password: derivedKey,
                public_salt: salt
            });

            localStorage.setItem(STORAGE_KEY_SALT, salt);
            localStorage.setItem(STORAGE_KEY_EMAIL, email);
            setSavedEmail(email);
            setHasAccount(true);

            return true;
        } catch (error) {
            console.error("Registration failed:", error);
            return false;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // 5. Logout
    const logout = useCallback(() => {
        clearSessionData();

        setEncryptionKey(null);
        setUser(null);
        setIsLocked(false);
        setSavedEmail(null);
        setHasAccount(false);
    }, []);

    // 6. Change Password (Key Rotation Sync)
    const changePassword = useCallback(async (newDerivedKey: string, newSalt: string, reencryptedSessions: any[]): Promise<boolean> => {
        setIsLoading(true);
        try {
            await api.post('auth/rotate-key/', {
                new_password: newDerivedKey,
                new_salt: newSalt,
                sessions: reencryptedSessions
            });

            // Update local state and persistence
            setEncryptionKey(newDerivedKey);
            localStorage.setItem(STORAGE_KEY_SALT, newSalt);

            return true;
        } catch (error) {
            console.error("Change Password Sync failed:", error);
            return false;
        } finally {
            setIsLoading(false);
        }
    }, []);

    const value = useMemo(() => ({
        user,
        encryptionKey,
        isLocked,
        savedEmail,
        login,
        register,
        unlock,
        logout,
        isLoading,
        hasAccount,
        changePassword
    }), [user, encryptionKey, isLocked, savedEmail, login, register, unlock, logout, isLoading, hasAccount, changePassword]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuthContext = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuthContext must be used within an AuthProvider');
    }
    return context;
};
