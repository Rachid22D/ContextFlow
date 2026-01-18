export interface SummaryCardProps {
    title: string;
    value: string | number;
    icon: React.ElementType; // Lucide icon component
    trend?: {
        value: number; // e.g., 12 for +12%
        label?: string; // e.g., "from last week"
    };
    iconColor?: string; // Tailwind class, e.g., "text-blue-600"
    iconBgColor?: string; // Tailwind class, e.g., "bg-blue-50"
    className?: string;
}

export interface ChartDataPoint {
    name: string;
    value: number;
    [key: string]: string | number;
}

export interface TimePerAppData {
    name: string;
    hours: number;
}

export interface FocusTrendData {
    day: string;
    focus: number;
}

