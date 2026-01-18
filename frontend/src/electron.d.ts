// src/electron.d.ts

export interface WindowData {
    title: string;
    owner: string;
    icon?: string;
}

declare global {
    interface Window {
        electronAPI: {
            onWindowUpdate: (callback: (data: WindowData) => void) => () => void;
            startTracking: () => void;
            stopTracking: () => void;
        };
    }
}