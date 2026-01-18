import { useState, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from './useAuth';
import { encryptData, decryptData } from '../utils/crypto';

// Define the interface for a WorkSession
interface WorkSession {
    id?: string;
    activity_type?: string;
    title: string;
    notes: string;
    steps?: any[];
    start_time?: string;
    duration?: number;
    end_time?: string;
    is_active?: boolean;
}

export const useVault = () => {
    const { encryptionKey } = useAuth();
    const [isLoading, setIsLoading] = useState(false);

    type SaveResult = { success: true } | { success: false; error: string; status?: number };

    // Function to save a new session to the Backend (The Vault)
    const saveSession = useCallback(async (sessionData: WorkSession): Promise<SaveResult> => {
        if (!encryptionKey) {
            console.error("Vault Error: No encryption key found. Session is locked.");
            return { success: false, error: 'no_encryption_key' };
        }

        // Quick check for auth token to provide clearer error messages
        const token = localStorage.getItem('access_token');
        if (!token) {
            console.error('Vault Error: No access token present in localStorage.');
            return { success: false, error: 'no_access_token' };
        }

        setIsLoading(true);
        try {
            // Step 1: Encrypt sensitive fields before they leave the client
            // 'steps' is an array of objects capturing user interactions
            const steps = sessionData.steps || [];

            const payload = {
                activity_type: sessionData.activity_type || "General Work",
                encrypted_title: encryptData(sessionData.title, encryptionKey),
                encrypted_notes: sessionData.notes ? encryptData(sessionData.notes, encryptionKey) : "",
                encrypted_steps: encryptData(JSON.stringify(steps), encryptionKey),
                start_time: sessionData.start_time,
                duration: sessionData.duration || 0,
                is_active: false // Mark as completed when saved to vault
            };

            // Step 2: POST the encrypted payload to Django
            await api.post('vault/sessions/', payload);

            return { success: true };
        } catch (error: any) {
            const status = error?.response?.status;
            const serverMsg = error?.response?.data || error?.message || 'unknown error';
            console.error('Vault Error: Failed to save session:', status, serverMsg);

            return { success: false, error: String(serverMsg), status };
        } finally {
            setIsLoading(false);
        }
    }, [encryptionKey]);

    // Function to retrieve and decrypt all user sessions
    const fetchSessions = useCallback(async (date?: string, page: number = 1): Promise<{ results: WorkSession[], count: number, hasNext: boolean, hasPrev: boolean }> => {
        if (!encryptionKey) {
            console.warn("Vault Fetch: No encryption key found. Returning empty list.");
            return { results: [], count: 0, hasNext: false, hasPrev: false };
        }

        setIsLoading(true);
        try {
            const params: any = { page };
            if (date) params.date = date;

            const response = await api.get('vault/sessions/', { params });

            // Django Rest Framework paginated response has 'results' and 'count'
            const rawData = response.data;
            const rawSessions = rawData.results || rawData; // Fallback if pagination is disabled
            const count = rawData.count || rawSessions.length;
            const hasNext = !!rawData.next;
            const hasPrev = !!rawData.previous;

            // Decrypt each session's sensitive fields
            const decryptedSessions = rawSessions.map((s: any) => {
                const decryptedTitle = decryptData<string>(s.encrypted_title, encryptionKey);
                const decryptedNotes = s.encrypted_notes ? decryptData<string>(s.encrypted_notes, encryptionKey) : "";
                const decryptedSteps = s.encrypted_steps ? decryptData<any[]>(s.encrypted_steps, encryptionKey) : [];

                if (!decryptedTitle) {
                    console.error(`Vault Fetch: Failed to decrypt session ID ${s.id}. Likely encrypted with a different key.`);
                }

                return {
                    ...s,
                    title: decryptedTitle || `[Decryption Error] ${s.id}`,
                    notes: decryptedNotes || "",
                    steps: decryptedSteps || []
                };
            });

            return {
                results: decryptedSessions,
                count,
                hasNext,
                hasPrev
            };
        } catch (error) {
            console.error('Vault Fetch: Failed to retrieve sessions:', error);
            return { results: [], count: 0, hasNext: false, hasPrev: false };
        } finally {
            setIsLoading(false);
        }
    }, [encryptionKey]);

    // Function to retrieve ALL raw encrypted sessions for re-encryption during master password change
    const fetchAllForRotation = useCallback(async (): Promise<any[]> => {
        setIsLoading(true);
        try {
            const response = await api.get('vault/sessions/all-for-rotation/');
            return response.data || [];
        } catch (error) {
            console.error('Vault Fetch Rotation: Failed to retrieve sessions:', error);
            return [];
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Function to soft delete a session from the backend
    const deleteSession = useCallback(async (sessionId: string): Promise<boolean> => {
        setIsLoading(true);
        try {
            await api.delete(`vault/sessions/${sessionId}/`);
            return true;
        } catch (error) {
            console.error('Vault Delete: Failed to remove session:', sessionId, error);
            return false;
        } finally {
            setIsLoading(false);
        }
    }, []);

    return {
        saveSession,
        fetchSessions,
        fetchAllForRotation,
        deleteSession,
        isLoading,
        encryptData,
        decryptData
    };
};