import React, { useState } from 'react';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { MyWorkPage } from './pages/MyWorkPage';
import { OrganizationPage } from './pages/OrganizationPage';
import { NotificationsPage } from './pages/NotificationsPage';

type PageKey = 'login' | 'dashboard' | 'my-work' | 'organization' | 'notifications';

export default function App() {
  const [activePage, setActivePage] = useState<PageKey>('dashboard');
  const [userEmail, setUserEmail] = useState<string>('kalepresanna@gmail.com');
  const [workspace, setWorkspace] = useState<string>('Acme Workspace');

  const navItems: { key: PageKey; label: string }[] = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'my-work', label: 'My Work' },
    { key: 'organization', label: 'Organization' },
    { key: 'notifications', label: 'Notifications' },
    { key: 'login', label: 'Login' },
  ];

  const handleLogout = () => {
    setActivePage('login');
  };

  const renderPage = () => {
    switch (activePage) {
      case 'login':
        return <LoginPage />;
      case 'dashboard':
        return (
          <DashboardPage
            userEmail={userEmail}
            workspace={workspace}
            onWorkspaceChange={(nextWorkspace) => setWorkspace(nextWorkspace)}
            onLogout={handleLogout}
          />
        );
     case 'my-work':
        return (
          <MyWorkPage
            userEmail={userEmail}
            onBackToDashboard={() => setActivePage('dashboard')}
          />
        );
      case 'organization':
        return (
          <OrganizationPage
            workspace={workspace}
            userEmail={userEmail}
            onBackToDashboard={() => setActivePage('dashboard')}
          />
        );
      case 'notifications':
        return (
          <NotificationsPage
            userEmail={userEmail}
            workspace={workspace}
            onBackToDashboard={() => setActivePage('dashboard')}
          />
        );
   }
  };

  return (
    <div className="app-shell">
      <nav className="topbar" aria-label="Primary Navigation">
        <div className="badge-group">
          <strong>Team Collaboration SaaS</strong>
        </div>
        <div className="task-controls">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setActivePage(item.key)}
              aria-current={activePage === item.key ? 'page' : undefined}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="page-container">{renderPage()}</main>
    </div>
  );
}