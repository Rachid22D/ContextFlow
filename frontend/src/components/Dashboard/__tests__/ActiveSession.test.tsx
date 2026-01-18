import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ActiveSession } from '../ActiveSession';

// Mock Lucide icons to avoid rendering complexities in unit tests
vi.mock('lucide-react', () => ({
    Clock: () => <span>Clock</span>,
    Pause: () => <span>Pause</span>,
    StopCircle: () => <span>StopCircle</span>,
    Code2: () => <span>Code2</span>,
    Chrome: () => <span>Chrome</span>,
    Terminal: () => <span>Terminal</span>,
    FolderOpen: () => <span>FolderOpen</span>,
}));

// Mock framer-motion to skip animations
vi.mock('framer-motion', () => ({
    motion: {
        div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    },
    AnimatePresence: ({ children }: any) => <>{children}</>,
}));

describe('ActiveSession Component', () => {
    const defaultProps = {
        title: 'Test Session',
        seconds: 5,
        isActive: true,
        onToggleActive: vi.fn(),
        onStop: vi.fn(),
    };

    it('renders correctly with given props', () => {
        render(<ActiveSession {...defaultProps} />);

        expect(screen.getByText('Test Session')).toBeInTheDocument();
        expect(screen.getByText('00:00:05')).toBeInTheDocument();
        expect(screen.getByText('Elapsed Time')).toBeInTheDocument();
    });

    it('displays Pause icon when active and Clock icon when paused', () => {
        const { rerender } = render(<ActiveSession {...defaultProps} />);
        expect(screen.getByText('Pause')).toBeInTheDocument();

        rerender(<ActiveSession {...defaultProps} isActive={false} />);
        expect(screen.getByText('Clock')).toBeInTheDocument();
    });

    it('calls onToggleActive when toggle button is clicked', () => {
        render(<ActiveSession {...defaultProps} />);
        const toggleButton = screen.getByTitle('Pause Tracking');

        fireEvent.click(toggleButton);
        expect(defaultProps.onToggleActive).toHaveBeenCalledTimes(1);
    });

    it('calls onStop when stop button is clicked', () => {
        render(<ActiveSession {...defaultProps} />);
        const stopButton = screen.getByTitle('Stop Session');

        fireEvent.click(stopButton);
        expect(defaultProps.onStop).toHaveBeenCalledTimes(1);
    });

    it('formats time correctly for hours and minutes', () => {
        const { rerender } = render(<ActiveSession {...defaultProps} seconds={3661} />); // 1h 1m 1s
        expect(screen.getByText('01:01:01')).toBeInTheDocument();

        rerender(<ActiveSession {...defaultProps} seconds={61} />); // 1m 1s
        expect(screen.getByText('00:01:01')).toBeInTheDocument();
    });
});
