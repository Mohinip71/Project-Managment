import { useEffect, useState } from 'react';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';

interface Session {
  email: string;
  workspace: string;
}

const SESSION_STORAGE_KEY = 'saas_active_session';

const loadSavedSession = (): Session | null => {
  try {
    const saved = localStorage.getItem(SESSION_STORAGE_KEY);
    return saved ? (JSON.parse(saved) as Session) : null;
  } catch {
    return null;
  }
};

export default function App() {
  const [session, setSession] = useState<Session | null>(() => loadSavedSession());

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [session]);

  if (!session) {
    return (
      <LoginPage
        onLoginSuccess={(email, workspace) => setSession({ email, workspace })}
      />
    );
  }

  return (
    <DashboardPage
      userEmail={session.email}
      workspace={session.workspace}
      onWorkspaceChange={(nextWorkspace) =>
        setSession((prev) => (prev ? { ...prev, workspace: nextWorkspace } : prev))
      }
      onLogout={() => setSession(null)}
    />
  );
}