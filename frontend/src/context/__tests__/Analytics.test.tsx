import { render, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DataProvider } from '../DataContext';
import { useData } from '../../hooks/useData';

// Mock the hooks used in DataContext
const mockFetchSessions = vi.fn();
const mockDeleteSession = vi.fn();

vi.mock('../../hooks/useVault', () => ({
    useVault: () => ({
        fetchSessions: mockFetchSessions,
        deleteSession: mockDeleteSession,
        isLoading: false
    })
}));

vi.mock('../../hooks/useAuth', () => ({
    useAuth: () => ({
        encryptionKey: 'test-key',
        isLocked: false
    })
}));

const TestConsumer = ({ onValue }: { onValue: (val: any) => void }) => {
    const data = useData();
    onValue(data);
    return null;
};

describe('DataContext Analytics Logic', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('calculates total tracked time correctly', async () => {
        const mockSessions = [
            { id: '1', title: 'Session 1', start_time: new Date().toISOString(), duration: 3600, steps: [] }, // 1h
            { id: '2', title: 'Session 2', start_time: new Date().toISOString(), duration: 1800, steps: [] }, // 30m
        ];

        mockFetchSessions.mockResolvedValue({
            results: mockSessions,
            count: 2,
            hasNext: false,
            hasPrev: false
        });

        let contextValue: any;
        await act(async () => {
            render(
                <DataProvider>
                    <TestConsumer onValue={(v) => { contextValue = v; }} />
                </DataProvider>
            );
        });

        // 1h + 30m = 1h 30m
        expect(contextValue.totalTrackedTime).toBe('1h 30m');
    });

    it('identifies the most productive day correctly', async () => {
        // Thursday is 2026-01-15
        const thursday = '2026-01-15T10:00:00Z';
        // Wednesday is 2026-01-14
        const wednesday = '2026-01-14T10:00:00Z';

        const mockSessions = [
            { id: '1', title: 'Session 1', start_time: thursday, duration: 5000, steps: [] },
            { id: '2', title: 'Session 2', start_time: wednesday, duration: 2000, steps: [] },
        ];

        mockFetchSessions.mockResolvedValue({
            results: mockSessions,
            count: 2,
            hasNext: false,
            hasPrev: false
        });

        let contextValue: any;
        await act(async () => {
            render(
                <DataProvider>
                    <TestConsumer onValue={(v) => { contextValue = v; }} />
                </DataProvider>
            );
        });

        expect(contextValue.productiveDay).toBe('Thursday');
    });

    it('calculates focus trends for the last 7 days', async () => {
        // Mock current date as 2026-01-17 (Saturday)
        vi.setSystemTime(new Date('2026-01-17T12:00:00Z'));

        const mockSessions = [
            { id: '1', title: 'Today', start_time: '2026-01-17T10:00:00Z', duration: 4 * 3600, steps: [] }, // 4h = 50% focus (of 8h target)
            { id: '2', title: 'Yesterday', start_time: '2026-01-16T10:00:00Z', duration: 8 * 3600, steps: [] }, // 8h = 100% focus
        ];

        mockFetchSessions.mockResolvedValue({
            results: mockSessions,
            count: 2,
            hasNext: false,
            hasPrev: false
        });

        let contextValue: any;
        await act(async () => {
            render(
                <DataProvider>
                    <TestConsumer onValue={(v) => { contextValue = v; }} />
                </DataProvider>
            );
        });

        const saturday = contextValue.focusTrendsStats.find((d: any) => d.day === 'Sat');
        const friday = contextValue.focusTrendsStats.find((d: any) => d.day === 'Fri');

        expect(saturday.focus).toBe(50);
        expect(friday.focus).toBe(100);

        // Average focus = (50 + 100 + 0*5) / 7 = 150 / 7 = 21.4 (rounded to 21)
        expect(contextValue.averageFocus).toBe(21);

        vi.useRealTimers();
    });

    it('aggregates time per application correctly', async () => {
        const mockSessions = [
            {
                id: '1',
                title: 'Coding',
                start_time: new Date().toISOString(),
                duration: 4000,
                steps: [
                    { id: 'a1', start_time: new Date().toISOString(), name: 'Activity', detail: 'VS Code' },
                    { id: 'a2', start_time: new Date().toISOString(), name: 'Activity', detail: 'Chrome' }
                ]
            },
        ];

        mockFetchSessions.mockResolvedValue({
            results: mockSessions,
            count: 1,
            hasNext: false,
            hasPrev: false
        });

        let contextValue: any;
        await act(async () => {
            render(
                <DataProvider>
                    <TestConsumer onValue={(v) => { contextValue = v; }} />
                </DataProvider>
            );
        });

        const vsCode = contextValue.timePerAppStats.find((a: any) => a.name === 'VS Code');
        const chrome = contextValue.timePerAppStats.find((a: any) => a.name === 'Chrome');

        // Total 4000s shared between 2 apps = 2000s each
        // 2000s = 0.55... hours (rounded to 0.6)
        expect(vsCode).toBeDefined();
        expect(chrome).toBeDefined();
        expect(vsCode.hours).toBe(0.6);
        expect(chrome.hours).toBe(0.6);
    });
});
