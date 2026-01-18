# ContextFlow - Frontend

The frontend of ContextFlow is a modern, type-safe application built with **React**, **TypeScript**, and **Electron**. It serves as the user interface and the command center for the activity tracking engine.

## 🏗️ Architecture

The frontend is split into two distinct layers that communicate via a secure Inter-Process Communication (IPC) bridge:

1.  **Renderer Process (React)**: Handles the UI, state, and business logic.
2.  **Main Process (Electron)**: Handles native OS operations (window management, active app polling).

### Directory Structure

```
frontend/
├── src/
│   ├── components/      # UI Building Blocks
│   │   ├── Dashboard/   # Core tracking views (Workspace, ActiveSession)
│   │   └── Common/      # Reusable UI elements (Buttons, Inputs)
│   ├── hooks/           # Custom React Hooks (useData, useVault)
│   ├── types/           # TS Interfaces for type safety
│   ├── electron.d.ts    # Global type definitions for the Window object
│   └── main.tsx         # Entry point
├── electron/            # Electron-specific code
│   ├── main.js          # App lifecycle & IPC listeners
│   └── preload.js       # ContextBridge security layer
└── ...
```

## 🔌 Electron Bridge

To ensure security, the Renderer process cannot access native Node.js APIs directly. Instead, we use a `ContextBridge` exposed as `window.electronAPI`.

**Exposed Methods:**
- `startTracking()`: Signals Electron to begin polling the active window (2s interval).
- `stopTracking()`: Signals Electron to stop the polling loop.
- `onWindowUpdate(callback)`: Subscription listener for real-time window change events.

## 🌟 Key Components

### `Workspace.tsx`
The heart of the application. It orchestrates the session lifecycle:
- Manages `isSessionActive` and `isTimerActive` states.
- Listens to Electron events to log activity steps.
- Handles the "Save to Vault" logic (encryption + API call).

### `ActiveSession.tsx`
A visual component responsible for:
- Displaying the live duration timer.
- Rendering the "Live Activity Stream" (scrolling log).
- Showing the dynamic "Detected Apps" list.

## 🎨 Styling

We use **Tailwind CSS** for rapid and consistent styling.
- **Glassmorphism**: Heavy use of `backdrop-blur`, semi-transparent backgrounds, and subtle borders.
- **Dark Mode**: Fully supported via Tailwind's `dark:` modifier.

## 🛠️ Development

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    *This runs Vite on `localhost:5173`.*

3.  **Launch Electron**:
    ```bash
    npm run electron
    ```
    *This launches the desktop window and loads the React dev server URL.*
