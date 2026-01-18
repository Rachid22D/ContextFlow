// electron/main.js
const { app, BrowserWindow } = require('electron');
const path = require('path');

// Define a window variable to be globally available in this file
let win;
let trackingInterval = null;

// Function to fetch the library and start tracking safely
async function startTracking() {
    if (trackingInterval) return; // Prevent multiple intervals

    // Correcting the import: fetching the entire library and checking its content
    const activeWinModule = await import('active-win');

    // In some versions, the function is default, and in others, it is named.
    // This line ensures access to the correct function regardless of the export type.
    const getActiveWindow = activeWinModule.activeWindow || activeWinModule.default;

    if (typeof getActiveWindow !== 'function') {
        console.error("Error: Could not find activeWindow function in the module.");
        return;
    }

    console.log("[Electron] Tracking Started");
    trackingInterval = setInterval(async () => {
        try {
            if (!win || win.isDestroyed()) {
                stopTracking();
                return;
            }

            // Execute the function
            const windowData = await getActiveWindow();

            if (windowData) {
                // The program name will appear here now
                // console.log(`[Tracking] Active App: ${windowData.owner.name}`);

                win.webContents.send('window-updated', {
                    title: windowData.title,
                    owner: windowData.owner.name,
                });
            }
        } catch (err) {
            console.error("Tracking Error:", err);
        }
    }, 2000);
}

function stopTracking() {
    if (trackingInterval) {
        clearInterval(trackingInterval);
        trackingInterval = null;
        console.log("[Electron] Tracking Stopped");
    }
}

function createWindow() {
    win = new BrowserWindow({
        width: 1100,
        height: 700,
        autoHideMenuBar: true,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    win.loadURL('http://localhost:5173');

    // IPC Listeners for React Control
    const { ipcMain } = require('electron');
    ipcMain.on('start-tracking', () => {
        startTracking();
    });

    ipcMain.on('stop-tracking', () => {
        stopTracking();
    });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
});