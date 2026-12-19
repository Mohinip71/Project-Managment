import React, { useMemo, useState } from 'react';
import { Badge, BadgeVariant } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

export type NotificationCategory = 'Task' | 'Workspace' | 'System';

export interface NotificationItem {
  id: number;
  title: string;
  description: string;
  category: NotificationCategory;
  workspace: string;
  timestamp: string;
  unread: boolean;
}

export interface NotificationsPageProps {
  userEmail: string;
  workspace: string;
  onBackToDashboard?: () => void;
}

type NotificationFilter = 'All' | 'Unread' | NotificationCategory;

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 1,
    title: 'Due urgency filter & sort added to Project Tasks',
    description:
      'Overdue, Due Today, and Due Soon indicators are now active on task cards.',
    category: 'Task',
    workspace: 'Acme Workspace',
    timestamp: '10 mins ago',
    unread: true,
  },
  {
    id: 2,
    title: 'MyWorkPage & OrganizationPage created',
    description:
      'New task list and team member directory views were added under src/pages/.',
    category: 'Workspace',
    workspace: 'Acme Workspace',
    timestamp: '1 hour ago',
    unread: true,
  },
  {
    id: 3,
    title: 'Rohan Verma invited to workspace',
    description:
      'An invitation with role Member was added to the organization directory.',
    category: 'Workspace',
    workspace: 'Northstar Ops',
    timestamp: 'Yesterday',
    unread: false,
  },
  {
    id: 4,
    title: 'Browser storage check reminder',
    description:
      'Verify localStorage or your backend API endpoint before closing the browser.',
    category: 'System',
    workspace: 'Acme Workspace',
    timestamp: '2 days ago',
    unread: false,
  },
];

const CATEGORY_BADGE_MAP: Record<NotificationCategory, BadgeVariant> = {
  Task: 'info',
  Workspace: 'success',
  System: 'warning',
};

const FILTER_TABS: NotificationFilter[] = [
  'All',
  'Unread',
  'Task',
  'Workspace',
  'System',
];

export const NotificationsPage: React.FC<NotificationsPageProps> = ({
  userEmail,
  workspace,
  onBackToDashboard,
}) => {
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [activeFilter, setActiveFilter] = useState<NotificationFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCount = useMemo(
    () => notifications.filter((item) => item.unread).length,
    [notifications]
  );

  const visibleNotifications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notifications.filter((item) => {
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.workspace.toLowerCase().includes(q);

      if (!matchesSearch) return false;
      if (activeFilter === 'Unread') return item.unread;
      if (activeFilter === 'All') return true;
      return item.category === activeFilter;
    });
  }, [notifications, activeFilter, searchQuery]);

  const handleToggleRead = (id: number) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, unread: !item.unread } : item
      )
    );
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  const handleDismiss = (id: number) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#f8fafc',
        fontFamily: 'sans-serif',
      }}
    >
      <header
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          padding: '1rem 2rem',
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <h1 style={{ margin: 0, fontSize: '1.25rem', color: '#0f172a' }}>
            Notifications
          </h1>
          <Badge
            label={`${unreadCount} Unread`}
            variant={unreadCount > 0 ? 'warning' : 'neutral'}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '0.875rem', color: '#64748b' }}>
            {userEmail}
          </span>
          {onBackToDashboard && (
            <button
              type="button"
              onClick={onBackToDashboard}
              style={{
                padding: '0.4rem 0.85rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
                color: '#334155',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Back to Dashboard
            </button>
          )}
        </div>
      </header>

      <main style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem 1.5rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            marginBottom: '1.25rem',
          }}
        >
          <div>
            <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.35rem', color: '#0f172a' }}>
              Activity &amp; Alerts
            </h2>
            <p style={{ margin: 0, fontSize: '0.9rem', color: '#64748b' }}>
              Updates across {workspace} and your team workspaces.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                style={{
                  padding: '0.5rem 0.85rem',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#ffffff',
                  color: '#0284c7',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Mark All Read
              </button>
            )}
            {notifications.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                style={{
                  padding: '0.5rem 0.85rem',
                  borderRadius: '8px',
                  border: '1px solid #fecaca',
                  backgroundColor: '#fef2f2',
                  color: '#b91c1c',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
            padding: '0.85rem',
            marginBottom: '1.25rem',
            backgroundColor: '#ffffff',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
          }}
        >
          <input
            type="text"
            placeholder="Search notifications by title, details, or workspace..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '0.55rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '0.875rem',
              boxSizing: 'border-box',
            }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  style={{
                    padding: '0.38rem 0.8rem',
                    borderRadius: '999px',
                    border: isActive ? '1px solid #0284c7' : '1px solid #cbd5e1',
                    backgroundColor: isActive ? '#e0f2fe' : '#f8fafc',
                    color: isActive ? '#0369a1' : '#475569',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {visibleNotifications.length === 0 ? (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <EmptyState
              title="No notifications to show"
              description={
                notifications.length === 0
                  ? 'You have cleared all notifications.'
                  : 'Try switching filter tabs or clearing your search query.'
              }
              actionLabel={
                notifications.length === 0 ? 'Restore Sample Alerts' : 'Reset Filters'
              }
              onAction={() => {
                if (notifications.length === 0) {
                  setNotifications(INITIAL_NOTIFICATIONS);
                }
                setActiveFilter('All');
                setSearchQuery('');
              }}
            />
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {visibleNotifications.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  padding: '1rem 1.25rem',
                  backgroundColor: item.unread ? '#f0f9ff' : '#ffffff',
                  borderRadius: '10px',
                  border: `1px solid ${item.unread ? '#bae6fd' : '#e2e8f0'}`,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem',
                    flex: '1 1 260px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    {item.unread && <Badge label="Unread" variant="info" />}
                    <Badge
                      label={item.category}
                      variant={CATEGORY_BADGE_MAP[item.category]}
                    />
                    <Badge label={item.workspace} variant="neutral" />
                    <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                      {item.timestamp}
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, color: '#0f172a' }}>
                    {item.title}
                  </div>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#475569' }}>
                    {item.description}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <button
                    type="button"
                    onClick={() => handleToggleRead(item.id)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      color: '#0284c7',
                      cursor: 'pointer',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                    }}
                  >
                    {item.unread ? 'Mark Read' : 'Mark Unread'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDismiss(item.id)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      color: '#94a3b8',
                      cursor: 'pointer',
                      fontSize: '0.82rem',
                    }}
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};