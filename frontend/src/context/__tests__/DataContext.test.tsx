import { render, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { DataProvider } from '../DataContext';
import { AuthProvider } from '../../context/AuthContext';
import { useData } from '../../hooks/useData';

// A simple component to consume the context and expose values for testing
const TestConsumer = ({ onValue }: { onValue: (val: any) => void }) => {
    const data = useData();
    onValue(data);
    return null;
};

describe('DataContext Global Timer', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('increments activeDuration when isTimerActive is true', async () => {
        let contextValue: any;

        render(
            <AuthProvider>
                <DataProvider>
                    <TestConsumer onValue={(v) => { contextValue = v; }} />
                </DataProvider>
            </AuthProvider>
        );

        // Initial state
        expect(contextValue.activeDuration).toBe(0);
        expect(contextValue.isTimerActive).toBe(false);

        // Start timer
        act(() => {
            contextValue.setIsTimerActive(true);
        });

        // Advance time by 3 seconds
        act(() => {
            vi.advanceTimersByTime(3000);
        });

        expect(contextValue.activeDuration).toBe(3);

        // Pause timer
        act(() => {
            contextValue.setIsTimerActive(false);
        });

        // Advance time by another 2 seconds
        act(() => {
            vi.advanceTimersByTime(2000);
        });

        // Should still be 3
        expect(contextValue.activeDuration).toBe(3);
    });
});
