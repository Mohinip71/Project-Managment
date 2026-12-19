import React, { useMemo, useState } from 'react';
import { Badge, BadgeVariant } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

export type TaskPriority = 'Low' | 'Medium' | 'High';
export type TaskStatus = 'In Progress' | 'Done' | 'Blocked';

export interface MyWorkTask {
  id: number;
  title: string;
  workspace: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  notes?: string;
}

export interface MyWorkPageProps {
  userEmail: string;
  tasks?: MyWorkTask[];
  onToggleDone?: (taskId: number) => void;
  onBackToDashboard?: () => void;
}

type WorkTab = 'All' | 'Overdue' | 'In Progress' | 'Blocked' | 'Done';

const SAMPLE_MY_WORK_TASKS: MyWorkTask[] = [
  {
    id: 101,
    title: 'Finalize LoginPage responsive layout',
    workspace: 'Acme Workspace',
    status: 'In Progress',
    priority: 'High',
    dueDate: '2026-12-17',
    notes: 'Verify padding on mobile screens below 480px.',
  },
  {
    id: 102,
    title: 'Build OrganizationPage member table',
    workspace: 'Acme Workspace',
    status: 'In Progress',
    priority: 'High',
    dueDate: '2026-12-20',
    notes: 'Include Name, Email, Role, and Status columns.',
  },
  {
    id: 103,
    title: 'Draft NotificationsPage unread filter',
    workspace: 'Northstar Ops',
    status: 'Blocked',
    priority: 'Medium',
    dueDate: '2026-12-22',
    notes: 'Waiting on notification payload format.',
  },
  {
    id: 104,
    title: 'Create reusable Badge, Modal & EmptyState components',
    workspace: 'Acme Workspace',
    status: 'Done',
    priority: 'Low',
    dueDate: '2026-12-15',
    notes: 'All three components saved in src/components/ui/.',
  },
];

const STATUS_BADGE_MAP: Record<TaskStatus, BadgeVariant> = {
  'In Progress': 'info',
  Done: 'success',
  Blocked: 'danger',
};

const PRIORITY_BADGE_MAP: Record<TaskPriority, BadgeVariant> = {
  Low: 'neutral',
  Medium: 'warning',
  High: 'danger',
};

const TABS: WorkTab[] = ['All', 'Overdue', 'In Progress', 'Blocked', 'Done'];

const isTaskOverdue = (task: MyWorkTask): boolean => {
  if (!task.dueDate || task.status === 'Done') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(task.dueDate.trim());
  if (!match) return false;
  const due = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return due.getTime() < today.getTime();
};

export const MyWorkPage: React.FC<MyWorkPageProps> = ({
  userEmail,
  tasks,
  onToggleDone,
  onBackToDashboard,
}) => {
  const [localTasks, setLocalTasks] = useState<MyWorkTask[]>(
    tasks ?? SAMPLE_MY_WORK_TASKS
  );
  const [activeTab, setActiveTab] = useState<WorkTab>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const taskList = tasks ?? localTasks;

  const stats = useMemo(
    () => ({
      total: taskList.length,
      inProgress: taskList.filter((t) => t.status === 'In Progress').length,
      overdue: taskList.filter((t) => isTaskOverdue(t)).length,
      done: taskList.filter((t) => t.status === 'Done').length,
    }),
    [taskList]
  );

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return taskList.filter((task) => {
      const matchesSearch =
        !q ||
        task.title.toLowerCase().includes(q) ||
        task.workspace.toLowerCase().includes(q) ||
        (task.notes ?? '').toLowerCase().includes(q);

      if (!matchesSearch) return false;

      if (activeTab === 'Overdue') return isTaskOverdue(task);
      if (activeTab === 'In Progress') return task.status === 'In Progress';
      if (activeTab === 'Blocked') return task.status === 'Blocked';
      if (activeTab === 'Done') return task.status === 'Done';
      return true;
    });
  }, [taskList, activeTab, searchQuery]);

  const handleToggleComplete = (taskId: number) => {
    if (onToggleDone) {
      onToggleDone(taskId);
      return;
    }
    setLocalTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: task.status === 'Done' ? 'In Progress' : 'Done',
            }
          : task
      )
    );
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
            My Work
          </h1>
          <Badge label={`${stats.total} Tasks`} variant="info" />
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

      <main style={{ maxWidth: '920px', margin: '0 auto', padding: '2rem 1.5rem' }}>
        <section
          aria-label="Task summary"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '0.9rem',
            marginBottom: '1.5rem',
          }}
        >
          {[
            { label: 'Total Assigned', value: stats.total, color: '#0f172a' },
            { label: 'In Progress', value: stats.inProgress, color: '#0369a1' },
            { label: 'Overdue', value: stats.overdue, color: '#b91c1c' },
            { label: 'Completed', value: stats.done, color: '#15803d' },
          ].map((card) => (
            <div
              key={card.label}
              style={{
                padding: '1rem 1.15rem',
                backgroundColor: '#ffffff',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
              }}
            >
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '0.35rem' }}>
                {card.label}
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: card.color }}>
                {card.value}
              </div>
            </div>
          ))}
        </section>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
            padding: '0.9rem',
            marginBottom: '1.25rem',
            backgroundColor: '#ffffff',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
          }}
        >
          <input
            type="text"
            placeholder="Search your tasks by title, workspace, or notes..."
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
            {TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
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

        {filteredTasks.length === 0 ? (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <EmptyState
              title="No matching work items"
              description="Try switching tabs or clearing your search filter to see more assigned tasks."
              actionLabel="Reset Filters"
              onAction={() => {
                setActiveTab('All');
                setSearchQuery('');
              }}
            />
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {filteredTasks.map((task) => {
              const overdue = isTaskOverdue(task);
              const isDone = task.status === 'Done';

              return (
                <div
                  key={task.id}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    padding: '1rem 1.25rem',
                    backgroundColor: '#ffffff',
                    borderRadius: '10px',
                    border: `1px solid ${overdue ? '#fca5a5' : '#e2e8f0'}`,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.75rem',
                      flex: '1 1 260px',
                    }}
                  >
                    <input
                      type="checkbox"
                      aria-label={`Mark ${task.title} as done`}
                      checked={isDone}
                      onChange={() => handleToggleComplete(task.id)}
                      style={{ marginTop: '0.2rem', cursor: 'pointer' }}
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                      <span
                        style={{
                          fontWeight: 600,
                          color: isDone ? '#64748b' : '#0f172a',
                          textDecoration: isDone ? 'line-through' : 'none',
                        }}
                      >
                        {task.title}
                      </span>
                      {task.notes && (
                        <span style={{ fontSize: '0.82rem', color: '#475569' }}>
                          {task.notes}
                        </span>
                      )}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                        <Badge label={task.workspace} variant="neutral" />
                        <Badge
                          label={`${task.priority} Priority`}
                          variant={PRIORITY_BADGE_MAP[task.priority]}
                        />
                        {overdue && <Badge label="Overdue" variant="danger" />}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                    }}
                  >
                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      Due: {task.dueDate || '—'}
                    </span>
                    <Badge
                      label={task.status}
                      variant={STATUS_BADGE_MAP[task.status]}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};