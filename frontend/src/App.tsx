// import { useState } from 'react'; // Not needed
import { useAuth } from './hooks/useAuth';
import { LoginView } from './components/Auth/LoginView';
import { DashboardLayout } from './components/Layout/DashboardLayout';
import { Header } from './components/Dashboard/Header';
import { TimelinePage } from './components/Dashboard/TimelinePage';
import { OverviewPage } from './pages/Dashboard/OverviewPage';
import { AnalyticsPage } from './pages/Dashboard/AnalyticsPage';
import { SettingsPage } from './pages/Dashboard/SettingsPage';
import { LockScreen } from './components/Auth/LockScreen';
import { AnimatePresence, motion } from 'framer-motion';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';

import { ThemeProvider, useTheme } from './context/ThemeContext';

function AppContent() {
  const { user, login, register, logout, unlock, isLoading, hasAccount, isLocked, savedEmail } = useAuth();
  const { theme } = useTheme();

  console.log('[ThemeDebug] Current theme:', theme);

  if (isLoading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-slate-950' : 'bg-slate-50'}`}>
        <div className="w-8 h-8 border-4 border-blue-500/30 border-t-blue-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  // If session exists but key is missing (page reload), show Lock Screen
  if (isLocked) {
    return (
      <LockScreen
        email={savedEmail}
        onUnlock={unlock}
        onLogout={logout}
      />
    );
  }

  return (
    <div className={`antialiased min-h-screen font-sans transition-colors duration-300 ${theme} ${theme === 'dark'
      ? 'bg-slate-950 text-slate-100'
      : 'bg-slate-50 text-slate-900'
      }`}>
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/login" element={
            !user ? (
              <LoginView
                onLogin={login}
                onRegister={register}
                hasExistingAccount={hasAccount}
              />
            ) : (
              <Navigate to="/overview" replace />
            )
          } />

          <Route path="/" element={
            user ? (
              <DashboardLayout>
                <Header onLogout={logout} />
                <div className="p-8">
                  <Outlet />
                </div>
              </DashboardLayout>
            ) : (
              <Navigate to="/login" replace />
            )
          }>
            <Route index element={<Navigate to="/overview" replace />} />
            <Route path="overview" element={<OverviewPage />} />
            <Route path="timeline" element={
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <TimelinePage />
              </motion.div>
            } />
            <Route path="analytics" element={
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <AnalyticsPage />
              </motion.div>
            } />
            <Route path="settings" element={
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <SettingsPage />
              </motion.div>
            } />
            <Route path="*" element={
              <div className="flex items-center justify-center h-64 text-slate-400">
                Page not found
              </div>
            } />
          </Route>
        </Routes>
      </AnimatePresence>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;