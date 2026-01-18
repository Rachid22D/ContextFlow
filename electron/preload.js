// electron/preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    // Channel to receive active window data from the main process
    onWindowUpdate: (callback) => {
        const subscription = (_event, value) => {
            console.log("Preload received window-updated:", value);
            callback(value);
        };
        ipcRenderer.on('window-updated', subscription);
        return () => ipcRenderer.removeListener('window-updated', subscription);
    },
    startTracking: () => ipcRenderer.send('start-tracking'),
    stopTracking: () => ipcRenderer.send('stop-tracking')
});