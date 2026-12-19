import React, { useEffect, useState } from 'react';
import { Badge, BadgeVariant } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';

export type TaskPriority = 'Low' | 'Medium' | 'High';
export type TaskStatus = 'In Progress' | 'Done' | 'Blocked';
export type StatusFilter = 'All' | TaskStatus;
export type PriorityFilter = 'All' | TaskPriority;
export type DueUrgency = 'overdue' | 'dueToday' | 'dueSoon' | null;
export type UrgencyFilter = 'All' | Exclude<DueUrgency, null>;
export type SortOption =
  | 'newest'
  | 'urgency'
  | 'dueDateAsc'
  | 'dueDateDesc'
  | 'priorityDesc';

export interface Task {
  id: number;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  notes: string;
}

export interface DashboardPageProps {
  userEmail: string;
  workspace: string;
  onWorkspaceChange: (nextWorkspace: string) => void;
  onLogout: () => void;
}

const WORKSPACES = ['Acme Workspace', 'Northstar Ops', 'Pixel Studio'];
const CUSTOM_WORKSPACES_KEY = 'saas_custom_workspaces';
const STATUS_OPTIONS: TaskStatus[] = ['In Progress', 'Done', 'Blocked'];
const PRIORITY_OPTIONS: TaskPriority[] = ['Low', 'Medium', 'High'];
const FILTER_OPTIONS: StatusFilter[] = ['All', ...STATUS_OPTIONS];
const DUE_SOON_DAYS = 3;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

const URGENCY_WEIGHT: Record<Exclude<DueUrgency, null>, number> = {
  overdue: 3,
  dueToday: 2,
  dueSoon: 1,
};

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

const DUE_URGENCY_CONFIG: Record<
  Exclude<DueUrgency, null>,
  { label: string; variant: BadgeVariant; cardBorder: string }
> = {
  overdue: {
    label: 'Overdue',
    variant: 'danger',
    cardBorder: '#fca5a5',
  },
  dueToday: {
    label: 'Due Today',
    variant: 'warning',
    cardBorder: '#fcd34d',
  },
  dueSoon: {
    label: 'Due Soon',
    variant: 'warning',
    cardBorder: '#fde68a',
  },
};

const STATUS_PILL_THEME: Record<
  TaskStatus,
  { bg: string; activeBg: string; text: string; border: string }
> = {
  'In Progress': {
    bg: '#f0f9ff',
    activeBg: '#e0f2fe',
    text: '#0369a1',
    border: '#bae6fd',
  },
  Done: {
    bg: '#f0fdf4',
    activeBg: '#dcfce7',
    text: '#15803d',
    border: '#bbf7d0',
  },
  Blocked: {
    bg: '#fef2f2',
    activeBg: '#fee2e2',
    text: '#b91c1c',
    border: '#fecaca',
  },
};

const SELECT_STYLES: React.CSSProperties = {
  padding: '0.35rem 0.55rem',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  backgroundColor: '#f8fafc',
  color: '#334155',
  fontSize: '0.8rem',
  fontWeight: 500,
  cursor: 'pointer',
};

const INPUT_STYLES: React.CSSProperties = {
  width: '100%',
  padding: '0.6rem 0.75rem',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  fontSize: '0.9rem',
  boxSizing: 'border-box',
};

const parseIsoDateAsLocalMidnight = (isoDate: string): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const parsed = new Date(year, month, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
};

const getTodayLocalMidnight = (): Date => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

const getDueUrgency = (task: Task, todayMidnight: Date): DueUrgency => {
  if (!task.dueDate || task.status === 'Done') return null;
  const dueMidnight = parseIsoDateAsLocalMidnight(task.dueDate);
  if (!dueMidnight) return null;

  const diffDays = Math.round(
    (dueMidnight.getTime() - todayMidnight.getTime()) / MS_PER_DAY
  );

  if (diffDays < 0) return 'overdue';
  if (diffDays === 0) return 'dueToday';
  if (diffDays <= DUE_SOON_DAYS) return 'dueSoon';
  return null;
};

const loadCustomWorkspaces = (): string[] => {
  try {
    const saved = localStorage.getItem(CUSTOM_WORKSPACES_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
};

const saveCustomWorkspaces = (workspaces: string[]): void => {
  try {
    localStorage.setItem(CUSTOM_WORKSPACES_KEY, JSON.stringify(workspaces));
  } catch {
    // Ignore storage errors
  }
};

const loadTasksForWorkspace = (ws: string): Task[] => {
  try {
    const saved = localStorage.getItem(`saas_tasks_${ws}`);
    if (!saved) return [];
    const parsed = JSON.parse(saved) as Partial<Task>[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Partial<Task> & { id: number; title: string } =>
        typeof item?.id === 'number' && typeof item?.title === 'string'
      )
      .map((item) => ({
        id: item.id,
        title: item.title,
        status:
          item.status && STATUS_OPTIONS.includes(item.status)
            ? item.status
            : 'In Progress',
        priority:
          item.priority && PRIORITY_OPTIONS.includes(item.priority)
            ? item.priority
            : 'Medium',
        dueDate: typeof item.dueDate === 'string' ? item.dueDate : '',
        notes: typeof item.notes === 'string' ? item.notes : '',
      }));
  } catch {
    return [];
  }
};

interface CreateWorkspaceModalProps {
  isOpen: boolean;
  existingWorkspaces: string[];
  onClose: () => void;
  onCreateWorkspace: (name: string) => void;
}

const CreateWorkspaceModal: React.FC<CreateWorkspaceModalProps> = ({
  isOpen,
  existingWorkspaces,
  onClose,
  onCreateWorkspace,
}) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName('');
      setError('');
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a workspace name.');
      return;
    }

    const duplicate = existingWorkspaces.some(
      (ws) => ws.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      setError('A workspace with that name already exists.');
      return;
    }

    onCreateWorkspace(trimmed);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} title="Create Workspace" onClose={onClose}>
      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
      >
        <div>
          <label
            htmlFor="workspaceNameInput"
            style={{
              display: 'block',
              fontSize: '0.85rem',
              fontWeight: 600,
              color: '#334155',
              marginBottom: '0.35rem',
            }}
          >
            Workspace Name
          </label>
          <input
            id="workspaceNameInput"
            type="text"
            placeholder="e.g. Client Portal or Q1 Launch"
            value={name}
            autoFocus
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            style={INPUT_STYLES}
          />
          {error && (
            <p
              style={{
                margin: '0.35rem 0 0',
                fontSize: '0.8rem',
                color: '#b91c1c',
              }}
            >
              {error}
            </p>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '0.5rem',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
              color: '#334155',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#0284c7',
              color: '#ffffff',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Create Workspace
          </button>
        </div>
      </form>
    </Modal>
  );
};

interface StatusSummaryPillsProps {
  statusFilter: StatusFilter;
  statusCounts: Record<TaskStatus, number>;
  onToggleStatus: (status: TaskStatus) => void;
}

const StatusSummaryPills: React.FC<StatusSummaryPillsProps> = ({
  statusFilter,
  statusCounts,
  onToggleStatus,
}) => (
  <div
    style={{
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: '0.5rem',
      marginBottom: '1.25rem',
    }}
  >
    {STATUS_OPTIONS.map((status) => {
      const isSelected = statusFilter === status;
      const theme = STATUS_PILL_THEME[status];

      return (
        <button
          key={status}
          type="button"
          onClick={() => onToggleStatus(status)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.35rem 0.75rem',
            borderRadius: '999px',
            border: `1px solid ${isSelected ? theme.text : theme.border}`,
            backgroundColor: isSelected ? theme.activeBg : theme.bg,
            color: theme.text,
            fontSize: '0.8rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <span>{status}</span>
          <span
            style={{
              padding: '0.05rem 0.45rem',
              borderRadius: '999px',
              backgroundColor: '#ffffff',
              color: '#0f172a',
              fontSize: '0.75rem',
              fontWeight: 700,
            }}
          >
            {statusCounts[status]}
          </span>
        </button>
      );
    })}
  </div>
);

interface TaskCardProps {
  task: Task;
  dueUrgency: DueUrgency;
  isEditing: boolean;
  editingTitle: string;
  onStartEdit: (task: Task) => void;
  onChangeEditingTitle: (value: string) => void;
  onSaveEdit: (id: number) => void;
  onCancelEdit: () => void;
  onOpenNotes: (task: Task) => void;
  onStatusChange: (id: number, status: TaskStatus) => void;
  onPriorityChange: (id: number, priority: TaskPriority) => void;
  onDueDateChange: (id: number, dueDate: string) => void;
  onDelete: (id: number) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  dueUrgency,
  isEditing,
  editingTitle,
  onStartEdit,
  onChangeEditingTitle,
  onSaveEdit,
  onCancelEdit,
  onOpenNotes,
  onStatusChange,
  onPriorityChange,
  onDueDateChange,
  onDelete,
}) => {
  const urgencyMeta = dueUrgency ? DUE_URGENCY_CONFIG[dueUrgency] : null;

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        padding: '1rem 1.25rem',
        backgroundColor: '#ffffff',
        borderRadius: '10px',
        border: `1px solid ${urgencyMeta ? urgencyMeta.cardBorder : '#e2e8f0'}`,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.35rem',
          flex: '1 1 240px',
        }}
      >
        {isEditing ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input
              type="text"
              aria-label="Edit task title"
              value={editingTitle}
              autoFocus
              onChange={(e) => onChangeEditingTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onSaveEdit(task.id);
                } else if (e.key === 'Escape') {
                  onCancelEdit();
                }
              }}
              style={{
                flex: 1,
                padding: '0.4rem 0.65rem',
                borderRadius: '8px',
                border: '1px solid #0284c7',
                fontSize: '0.9rem',
                color: '#0f172a',
              }}
            />
            <button
              type="button"
              onClick={() => onSaveEdit(task.id)}
              style={{
                padding: '0.4rem 0.7rem',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0284c7',
                color: '#ffffff',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Save
            </button>
            <button
              type="button"
              onClick={onCancelEdit}
              style={{
                padding: '0.4rem 0.65rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
                color: '#475569',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
          </div>
        ) : (
          <span style={{ fontWeight: 500, color: '#0f172a' }}>{task.title}</span>
        )}

        {task.notes.trim() && (
          <p
            style={{
              margin: 0,
              fontSize: '0.82rem',
              color: '#475569',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '460px',
            }}
            title={task.notes}
          >
            Note: {task.notes.trim()}
          </p>
        )}

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <Badge
            label={`${task.priority} Priority`}
            variant={PRIORITY_BADGE_MAP[task.priority]}
          />
          {urgencyMeta && (
            <Badge label={urgencyMeta.label} variant={urgencyMeta.variant} />
          )}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <label
              htmlFor={`due-${task.id}`}
              style={{ fontSize: '0.78rem', color: '#64748b' }}
            >
              Due:
            </label>
            <input
              id={`due-${task.id}`}
              type="date"
              aria-label={`Due date for ${task.title}`}
              value={task.dueDate}
              onChange={(e) => onDueDateChange(task.id, e.target.value)}
              style={{
                padding: '0.25rem 0.45rem',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#f8fafc',
                color: '#334155',
                fontSize: '0.78rem',
              }}
            />
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '0.6rem',
        }}
      >
        <Badge label={task.status} variant={STATUS_BADGE_MAP[task.status]} />
        <select
          aria-label={`Change status for ${task.title}`}
          value={task.status}
          onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
          style={SELECT_STYLES}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <select
          aria-label={`Change priority for ${task.title}`}
          value={task.priority}
          onChange={(e) =>
            onPriorityChange(task.id, e.target.value as TaskPriority)
          }
          style={SELECT_STYLES}
        >
          {PRIORITY_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option} Priority
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => onOpenNotes(task)}
          style={{
            border: 'none',
            background: 'transparent',
            color: task.notes.trim() ? '#0f766e' : '#64748b',
            cursor: 'pointer',
            fontSize: '0.85rem',
            fontWeight: 500,
          }}
        >
          {task.notes.trim() ? 'Notes •' : 'Notes'}
        </button>
        {!isEditing && (
          <button
            type="button"
            onClick={() => onStartEdit(task)}
            style={{
              border: 'none',
              background: 'transparent',
              color: '#0284c7',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 500,
            }}
          >
            Edit
          </button>
        )}
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          style={{
            border: 'none',
            background: 'transparent',
            color: '#94a3b8',
            cursor: 'pointer',
            fontSize: '0.85rem',
          }}
        >
          Delete
        </button>
      </div>
    </div>
  );
};

interface TaskNotesModalProps {
  task: Task | null;
  dueUrgency: DueUrgency;
  onClose: () => void;
  onSaveNotes: (id: number, notes: string) => void;
}

const TaskNotesModal: React.FC<TaskNotesModalProps> = ({
  task,
  dueUrgency,
  onClose,
  onSaveNotes,
}) => {
  const [notesDraft, setNotesDraft] = useState('');

  useEffect(() => {
    setNotesDraft(task ? task.notes : '');
  }, [task]);

  if (!task) return null;

  const urgencyMeta = dueUrgency ? DUE_URGENCY_CONFIG[dueUrgency] : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveNotes(task.id, notesDraft);
    onClose();
  };

  return (
    <Modal isOpen={Boolean(task)} title={`Notes: ${task.title}`} onClose={onClose}>
      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <Badge label={task.status} variant={STATUS_BADGE_MAP[task.status]} />
          <Badge
            label={`${task.priority} Priority`}
            variant={PRIORITY_BADGE_MAP[task.priority]}
          />
          {urgencyMeta && (
            <Badge label={urgencyMeta.label} variant={urgencyMeta.variant} />
          )}
          {task.dueDate && <Badge label={`Due ${task.dueDate}`} variant="neutral" />}
        </div>

        <div>
          <label
            htmlFor="taskNotesTextarea"
            style={{
              display: 'block',
              fontSize: '0.85rem',
              fontWeight: 600,
              color: '#334155',
              marginBottom: '0.35rem',
            }}
          >
            Task Notes & Context
          </label>
          <textarea
            id="taskNotesTextarea"
            rows={4}
            placeholder="Add links, blockers, acceptance criteria, or quick reminders..."
            value={notesDraft}
            onChange={(e) => setNotesDraft(e.target.value)}
            style={{ ...INPUT_STYLES, resize: 'vertical' }}
          />
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '0.5rem',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
              color: '#334155',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#0284c7',
              color: '#ffffff',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Save Notes
          </button>
        </div>
      </form>
    </Modal>
  );
};

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateTask: (payload: {
    title: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string;
    notes: string;
  }) => void;
}

const CreateTaskModal: React.FC<CreateTaskModalProps> = ({
  isOpen,
  onClose,
  onCreateTask,
}) => {
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<TaskStatus>('In Progress');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onCreateTask({
      title: title.trim(),
      status,
      priority,
      dueDate,
      notes,
    });

    setTitle('');
    setStatus('In Progress');
    setPriority('Medium');
    setDueDate('');
    setNotes('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} title="Create New Task" onClose={onClose}>
      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
      >
        <div>
          <label
            htmlFor="taskTitle"
            style={{
              display: 'block',
              fontSize: '0.85rem',
              fontWeight: 600,
              color: '#334155',
              marginBottom: '0.35rem',
            }}
          >
            Task Title
          </label>
          <input
            id="taskTitle"
            type="text"
            placeholder="e.g. Set up database schema"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={INPUT_STYLES}
          />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.75rem',
          }}
        >
          <div>
            <label
              htmlFor="taskStatus"
              style={{
                display: 'block',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '0.35rem',
              }}
            >
              Status
            </label>
            <select
              id="taskStatus"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              style={{ ...INPUT_STYLES, backgroundColor: '#ffffff' }}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="taskPriority"
              style={{
                display: 'block',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '0.35rem',
              }}
            >
              Priority
            </label>
            <select
              id="taskPriority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              style={{ ...INPUT_STYLES, backgroundColor: '#ffffff' }}
            >
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option} Priority
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="taskDueDate"
            style={{
              display: 'block',
              fontSize: '0.85rem',
              fontWeight: 600,
              color: '#334155',
              marginBottom: '0.35rem',
            }}
          >
            Target / Due Date (Optional)
          </label>
          <input
            id="taskDueDate"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            style={INPUT_STYLES}
          />
        </div>

        <div>
          <label
            htmlFor="taskNotes"
            style={{
              display: 'block',
              fontSize: '0.85rem',
              fontWeight: 600,
              color: '#334155',
              marginBottom: '0.35rem',
            }}
          >
            Notes (Optional)
          </label>
          <textarea
            id="taskNotes"
            rows={3}
            placeholder="Optional context, links, or checklist notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            style={{ ...INPUT_STYLES, resize: 'vertical' }}
          />
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '0.5rem',
            marginTop: '0.5rem',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
              color: '#334155',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#0284c7',
              color: '#ffffff',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Add Task
          </button>
        </div>
      </form>
    </Modal>
  );
};

export const DashboardPage: React.FC<DashboardPageProps> = ({
  userEmail,
  workspace,
  onWorkspaceChange,
  onLogout,
}) => {
  const storageKey = `saas_tasks_${workspace}`;

  const [customWorkspaces, setCustomWorkspaces] = useState<string[]>(() =>
    loadCustomWorkspaces()
  );
  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState(false);

  const [tasks, setTasks] = useState<Task[]>(() => loadTasksForWorkspace(workspace));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeNotesTaskId, setActiveNotesTaskId] = useState<number | null>(null);

  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');
  const [urgencyFilter, setUrgencyFilter] = useState<UrgencyFilter>('All');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  useEffect(() => {
    setTasks(loadTasksForWorkspace(workspace));
    setActiveNotesTaskId(null);
    setEditingTaskId(null);
    setEditingTitle('');
    setSearchQuery('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setUrgencyFilter('All');
    setSortBy('newest');
  }, [workspace]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(tasks));
    } catch {
      // Ignore storage errors
    }
  }, [storageKey, tasks]);

  const allWorkspaces = Array.from(
    new Set([...WORKSPACES, ...customWorkspaces, workspace].filter(Boolean))
  );

  const handleCreateWorkspace = (nextName: string) => {
    if (!WORKSPACES.includes(nextName) && !customWorkspaces.includes(nextName)) {
      const updated = [...customWorkspaces, nextName];
      setCustomWorkspaces(updated);
      saveCustomWorkspaces(updated);
    }
    onWorkspaceChange(nextName);
  };

  const todayMidnight = getTodayLocalMidnight();

  const statusCounts: Record<TaskStatus, number> = {
    'In Progress': tasks.filter((task) => task.status === 'In Progress').length,
    Done: tasks.filter((task) => task.status === 'Done').length,
    Blocked: tasks.filter((task) => task.status === 'Blocked').length,
  };

  const overdueCount = tasks.filter(
    (task) => getDueUrgency(task, todayMidnight) === 'overdue'
  ).length;

  const activeNotesTask =
    tasks.find((task) => task.id === activeNotesTaskId) ?? null;

  const handleCreateTask = ({
    title,
    status,
    priority,
    dueDate,
    notes,
  }: {
    title: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string;
    notes: string;
  }) => {
    const newTask: Task = {
      id: Date.now(),
      title,
      status,
      priority,
      dueDate,
      notes,
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleSaveNotes = (id: number, nextNotes: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, notes: nextNotes } : task))
    );
  };

  const handleStartEdit = (task: Task) => {
    setEditingTaskId(task.id);
    setEditingTitle(task.title);
  };

  const handleCancelEdit = () => {
    setEditingTaskId(null);
    setEditingTitle('');
  };

  const handleSaveEdit = (id: number) => {
    const trimmed = editingTitle.trim();
    if (!trimmed) {
      handleCancelEdit();
      return;
    }

    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, title: trimmed } : task))
    );
    setEditingTaskId(null);
    setEditingTitle('');
  };

  const handleStatusChange = (id: number, nextStatus: TaskStatus) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, status: nextStatus } : task))
    );
  };

  const handlePriorityChange = (id: number, nextPriority: TaskPriority) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, priority: nextPriority } : task))
    );
  };

  const handleDueDateChange = (id: number, nextDueDate: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, dueDate: nextDueDate } : task))
    );
  };

  const handleDeleteTask = (id: number) => {
    if (editingTaskId === id) {
      handleCancelEdit();
    }
    if (activeNotesTaskId === id) {
      setActiveNotesTaskId(null);
    }
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const handleClearWorkspaceTasks = () => {
    setTasks([]);
    setActiveNotesTaskId(null);
    setEditingTaskId(null);
    setEditingTitle('');
    setSearchQuery('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setUrgencyFilter('All');
    setSortBy('newest');
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage errors
    }
  };

  const handleToggleStatusPill = (status: TaskStatus) => {
    setStatusFilter((prev) => (prev === status ? 'All' : status));
  };

  const visibleTasks = tasks
    .filter((task) => {
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        task.title.toLowerCase().includes(query) ||
        task.notes.toLowerCase().includes(query);
      const matchesStatus =
        statusFilter === 'All' || task.status === statusFilter;
      const matchesPriority =
        priorityFilter === 'All' || task.priority === priorityFilter;
      const matchesUrgency =
        urgencyFilter === 'All' ||
        getDueUrgency(task, todayMidnight) === urgencyFilter;
      return matchesSearch && matchesStatus && matchesPriority && matchesUrgency;
    })
    .sort((a, b) => {
      if (sortBy === 'urgency') {
        const urgencyA = getDueUrgency(a, todayMidnight);
        const urgencyB = getDueUrgency(b, todayMidnight);
        const weightA = urgencyA ? URGENCY_WEIGHT[urgencyA] : 0;
        const weightB = urgencyB ? URGENCY_WEIGHT[urgencyB] : 0;
        if (weightB !== weightA) return weightB - weightA;
        if (a.dueDate && b.dueDate) {
          const dateCmp = a.dueDate.localeCompare(b.dueDate);
          if (dateCmp !== 0) return dateCmp;
        } else if (a.dueDate) {
          return -1;
        } else if (b.dueDate) {
          return 1;
        }
        return b.id - a.id;
      }

      if (sortBy === 'priorityDesc') {
        const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        return diff !== 0 ? diff : b.id - a.id;
      }

      if (sortBy === 'dueDateAsc' || sortBy === 'dueDateDesc') {
        if (!a.dueDate && !b.dueDate) return b.id - a.id;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        const comparison = a.dueDate.localeCompare(b.dueDate);
        return sortBy === 'dueDateAsc' ? comparison : -comparison;
      }

      return b.id - a.id;
    });

  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setUrgencyFilter('All');
    setSortBy('newest');
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: 'sans-serif' }}>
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
          <label
            htmlFor="navbarWorkspace"
            style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}
          >
            Workspace:
          </label>
          <select
            id="navbarWorkspace"
            aria-label="Switch workspace"
            value={workspace}
            onChange={(e) => onWorkspaceChange(e.target.value)}
            style={{
              padding: '0.4rem 0.65rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#f8fafc',
              color: '#0f172a',
              fontSize: '0.95rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {allWorkspaces.map((ws) => (
              <option key={ws} value={ws}>
                {ws}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setIsWorkspaceModalOpen(true)}
            style={{
              padding: '0.38rem 0.7rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
              color: '#0284c7',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            + Workspace
          </button>
          <Badge label="Active" variant="success" />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '0.875rem', color: '#64748b' }}>{userEmail}</span>
          <button
            type="button"
            onClick={onLogout}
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
            Sign Out
          </button>
        </div>
      </header>

      <main style={{ maxWidth: '860px', margin: '0 auto', padding: '2rem 1.5rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            marginBottom: '1.5rem',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.5rem', color: '#0f172a' }}>
                Project Tasks
              </h1>
              {overdueCount > 0 && (
                <Badge label={`${overdueCount} Overdue`} variant="danger" />
              )}
            </div>
            <p style={{ margin: 0, fontSize: '0.9rem', color: '#64748b' }}>
              Manage and track tasks for {workspace}.
            </p>
          </div>
          {tasks.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <button
                type="button"
                onClick={handleClearWorkspaceTasks}
                style={{
                  padding: '0.55rem 0.9rem',
                  borderRadius: '8px',
                  border: '1px solid #fecaca',
                  backgroundColor: '#fef2f2',
                  color: '#b91c1c',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                }}
              >
                Clear Tasks
              </button>
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                style={{
                  padding: '0.55rem 1rem',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#0284c7',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                }}
              >
                + New Task
              </button>
            </div>
          )}
        </div>

        {tasks.length > 0 && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              marginBottom: '1rem',
              padding: '0.85rem',
              backgroundColor: '#ffffff',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '0.75rem',
              }}
            >
              <input
                type="text"
                placeholder="Search tasks by title or notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  flex: '1 1 220px',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.875rem',
                  boxSizing: 'border-box',
                }}
              />

              <select
                aria-label="Filter by priority"
                value={priorityFilter}
                onChange={(e) =>
                  setPriorityFilter(e.target.value as PriorityFilter)
                }
                style={SELECT_STYLES}
              >
                <option value="All">All Priorities</option>
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>

              <select
                aria-label="Filter by due urgency"
                value={urgencyFilter}
                onChange={(e) =>
                  setUrgencyFilter(e.target.value as UrgencyFilter)
                }
                style={SELECT_STYLES}
              >
                <option value="All">All Urgencies</option>
                <option value="overdue">Overdue</option>
                <option value="dueToday">Due Today</option>
                <option value="dueSoon">Due Soon (3d)</option>
              </select>

              <select
                aria-label="Sort tasks"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                style={SELECT_STYLES}
              >
                <option value="newest">Sort: Newest First</option>
                <option value="urgency">Sort: Urgency (Overdue First)</option>
                <option value="dueDateAsc">Sort: Due Date (Soonest)</option>
                <option value="dueDateDesc">Sort: Due Date (Latest)</option>
                <option value="priorityDesc">Sort: Priority (High → Low)</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {FILTER_OPTIONS.map((option) => {
                const isActive = statusFilter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setStatusFilter(option)}
                    style={{
                      padding: '0.4rem 0.75rem',
                      borderRadius: '999px',
                      border: isActive ? '1px solid #0284c7' : '1px solid #cbd5e1',
                      backgroundColor: isActive ? '#e0f2fe' : '#f8fafc',
                      color: isActive ? '#0369a1' : '#475569',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tasks.length > 0 && (
          <StatusSummaryPills
            statusFilter={statusFilter}
            statusCounts={statusCounts}
            onToggleStatus={handleToggleStatusPill}
          />
        )}

        {tasks.length === 0 ? (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <EmptyState
              title="No tasks yet"
              description={`There are no tasks in ${workspace} right now. Create your first one to get started.`}
              actionLabel="Create Task"
              onAction={() => setIsModalOpen(true)}
            />
          </div>
        ) : visibleTasks.length === 0 ? (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <EmptyState
              title="No matching tasks"
              description="Try changing your search keyword, status filter, priority filter, or urgency filter."
              actionLabel="Clear Filters"
              onAction={handleClearFilters}
            />
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {visibleTasks.map((task) => {
              const dueUrgency = getDueUrgency(task, todayMidnight);
              return (
                <TaskCard
                  key={task.id}
                  task={task}
                  dueUrgency={dueUrgency}
                  isEditing={editingTaskId === task.id}
                  editingTitle={editingTitle}
                  onStartEdit={handleStartEdit}
                  onChangeEditingTitle={setEditingTitle}
                  onSaveEdit={handleSaveEdit}
                  onCancelEdit={handleCancelEdit}
                  onOpenNotes={(selected) => setActiveNotesTaskId(selected.id)}
                  onStatusChange={handleStatusChange}
                  onPriorityChange={handlePriorityChange}
                  onDueDateChange={handleDueDateChange}
                  onDelete={handleDeleteTask}
                />
              );
            })}
          </div>
        )}
      </main>

      <CreateWorkspaceModal
        isOpen={isWorkspaceModalOpen}
        existingWorkspaces={allWorkspaces}
        onClose={() => setIsWorkspaceModalOpen(false)}
        onCreateWorkspace={handleCreateWorkspace}
      />

      <CreateTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreateTask={handleCreateTask}
      />

      <TaskNotesModal
        task={activeNotesTask}
        dueUrgency={
          activeNotesTask ? getDueUrgency(activeNotesTask, todayMidnight) : null
        }
        onClose={() => setActiveNotesTaskId(null)}
        onSaveNotes={handleSaveNotes}
      />
    </div>
  );
};