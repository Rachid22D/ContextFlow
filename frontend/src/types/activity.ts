export interface Activity {
    id: string;
    name: string; // e.g., "VS Code", "Chrome"
    type: 'app' | 'url' | 'file';
    timestamp: string;
    icon?: string; // Lucide icon name or path
    details?: string; // e.g. "project-main.tsx - VS Code"
}

export interface CurrentSession {
    title: string;
    activityType: string;
    notes?: string;
    startTime: string;
}

export interface WorkSession {
    id: string;
    title: string; // e.g., "Coding ContextFlow"
    activityType?: string;
    notes?: string;
    startTime: string;
    endTime?: string;
    duration: number; // in seconds
    activities: Activity[];
    isLocked: boolean; // For "Encrypted" status
}
