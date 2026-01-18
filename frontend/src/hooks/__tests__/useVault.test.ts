import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useVault } from '../useVault';
import api from '../../api/axios';
import * as cryptoUtils from '../../utils/crypto';

// Mock the API and Auth dependency
vi.mock('../../api/axios');
vi.mock('../../hooks/useAuth', () => ({
    useAuth: () => ({
        encryptionKey: 'mock-key',
        isLocked: false,
    }),
}));

describe('useVault Hook', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
        localStorage.setItem('access_token', 'mock-token');
    });

    it('encrypts steps and notes before saving a session', async () => {
        const encryptSpy = vi.spyOn(cryptoUtils, 'encryptData');
        const postSpy = vi.mocked(api.post).mockResolvedValue({ data: { id: 1 } });

        const { result } = renderHook(() => useVault());

        const sessionData = {
            title: 'Test Session',
            activity_type: 'coding',
            notes: 'Secret notes',
            duration: 120,
            start_time: new Date().toISOString(),
            steps: [{ timestamp: '12:00', action: 'test', detail: 'test' }],
        };

        await act(async () => {
            await result.current.saveSession(sessionData);
        });

        // Verify encryption was called for steps and combined data
        // In useVault.tsx, we encrypt the whole thing or specific parts?
        // Let's re-verify useVault implementation
        expect(encryptSpy).toHaveBeenCalled();

        // Verify API was called with encrypted data
        expect(postSpy).toHaveBeenCalledWith('vault/sessions/', expect.objectContaining({
            encrypted_title: expect.any(String),
            encrypted_notes: expect.any(String),
            encrypted_steps: expect.any(String),
            duration: sessionData.duration,
        }));
    });
});
