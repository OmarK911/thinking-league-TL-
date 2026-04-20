import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';

import AuthPage       from './components/auth/AuthPage.jsx';
import OnboardingPage from './components/onboarding/OnboardingPage.jsx';
import DashboardPage  from './components/dashboard/DashboardPage.jsx';
import SessionPage    from './components/session/SessionPage.jsx';
import ResultsPage    from './components/results/ResultsPage.jsx';
import ProgressPage   from './components/progress/ProgressPage.jsx';

// ── Route guards ────────────────────────────────────────────────────────────
function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function RequireOnboarding({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (!user.onboardingComplete) return <Navigate to="/onboarding" replace />;
  return children;
}

function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenSpinner />;
  if (user?.onboardingComplete) return <Navigate to="/dashboard" replace />;
  if (user && !user.onboardingComplete) return <Navigate to="/onboarding" replace />;
  return children;
}

function FullScreenSpinner() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <div className="spinner spinner-lg" />
    </div>
  );
}

// ── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login"  element={<PublicOnly><AuthPage mode="login" /></PublicOnly>} />
          <Route path="/signup" element={<PublicOnly><AuthPage mode="register" /></PublicOnly>} />

          {/* Requires auth but not onboarding */}
          <Route path="/onboarding" element={<RequireAuth><OnboardingPage /></RequireAuth>} />

          {/* Requires auth + onboarding */}
          <Route path="/dashboard"         element={<RequireOnboarding><DashboardPage /></RequireOnboarding>} />
          <Route path="/session/:sessionId" element={<RequireOnboarding><SessionPage /></RequireOnboarding>} />
          <Route path="/results/:sessionId" element={<RequireOnboarding><ResultsPage /></RequireOnboarding>} />
          <Route path="/progress"           element={<RequireOnboarding><ProgressPage /></RequireOnboarding>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
