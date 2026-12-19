import React, { useMemo, useState } from 'react';
import { Badge, BadgeVariant } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';

export type MemberRole = 'Owner' | 'Admin' | 'Member' | 'Viewer';
export type MemberStatus = 'Active' | 'Invited' | 'Inactive';

export interface WorkspaceMember {
  id: number;
  name: string;
  email: string;
  role: MemberRole;
  status: MemberStatus;
  department: string;
  joinedDate: string;
}

export interface OrganizationPageProps {
  workspace: string;
  userEmail: string;
  onBackToDashboard?: () => void;
}

const ROLE_OPTIONS: MemberRole[] = ['Owner', 'Admin', 'Member', 'Viewer'];
const ROLE_FILTER_OPTIONS: Array<'All' | MemberRole> = ['All', ...ROLE_OPTIONS];

const INITIAL_MEMBERS: WorkspaceMember[] = [
  {
    id: 1,
    name: 'Prasanna Kale',
    email: 'prasannakale882@gmail.com',
    role: 'Owner',
    status: 'Active',
    department: 'Frontend & QA',
    joinedDate: '2026-10-12',
  },
  {
    id: 2,
    name: 'Aarav Sharma',
    email: 'aarav.sharma@acmeworkspace.dev',
    role: 'Admin',
    status: 'Active',
    department: 'Backend Engineering',
    joinedDate: '2026-10-18',
  },
  {
    id: 3,
    name: 'Sneha Reddy',
    email: 'sneha.reddy@acmeworkspace.dev',
    role: 'Member',
    status: 'Active',
    department: 'Product Design',
    joinedDate: '2026-11-02',
  },
  {
    id: 4,
    name: 'Rohan Verma',
    email: 'rohan.verma@acmeworkspace.dev',
    role: 'Member',
    status: 'Invited',
    department: 'QA & Testing',
    joinedDate: '2026-12-10',
  },
  {
    id: 5,
    name: 'Meera Nair',
    email: 'meera.nair@acmeworkspace.dev',
    role: 'Viewer',
    status: 'Inactive',
    department: 'Operations',
    joinedDate: '2026-09-25',
  },
];

const ROLE_BADGE_MAP: Record<MemberRole, BadgeVariant> = {
  Owner: 'info',
  Admin: 'warning',
  Member: 'neutral',
  Viewer: 'neutral',
};

const STATUS_BADGE_MAP: Record<MemberStatus, BadgeVariant> = {
  Active: 'success',
  Invited: 'warning',
  Inactive: 'danger',
};

const INPUT_STYLES: React.CSSProperties = {
  width: '100%',
  padding: '0.55rem 0.75rem',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  fontSize: '0.875rem',
  boxSizing: 'border-box',
};

export const OrganizationPage: React.FC<OrganizationPageProps> = ({
  workspace,
  userEmail,
  onBackToDashboard,
}) => {
  const [members, setMembers] = useState<WorkspaceMember[]>(INITIAL_MEMBERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | MemberRole>('All');
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<MemberRole>('Member');
  const [inviteDepartment, setInviteDepartment] = useState('Engineering');
  const [inviteError, setInviteError] = useState('');

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members.filter((member) => {
      const matchesSearch =
        !q ||
        member.name.toLowerCase().includes(q) ||
        member.email.toLowerCase().includes(q) ||
        member.department.toLowerCase().includes(q);
      const matchesRole = roleFilter === 'All' || member.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [members, searchQuery, roleFilter]);

  const counts = useMemo(
    () => ({
      total: members.length,
      active: members.filter((m) => m.status === 'Active').length,
      invited: members.filter((m) => m.status === 'Invited').length,
    }),
    [members]
  );

  const handleRoleChange = (id: number, nextRole: MemberRole) => {
    setMembers((prev) =>
      prev.map((member) =>
        member.id === id ? { ...member, role: nextRole } : member
      )
    );
  };

  const handleRemoveMember = (id: number) => {
    setMembers((prev) => prev.filter((member) => member.id !== id));
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = inviteName.trim();
    const trimmedEmail = inviteEmail.trim().toLowerCase();

    if (!trimmedName || !trimmedEmail) {
      setInviteError('Please enter both name and email address.');
      return;
    }

    if (members.some((m) => m.email.toLowerCase() === trimmedEmail)) {
      setInviteError('A member with that email already exists in this workspace.');
      return;
    }

    const todayIso = new Date().toISOString().slice(0, 10);
    const newMember: WorkspaceMember = {
      id: Date.now(),
      name: trimmedName,
      email: trimmedEmail,
      role: inviteRole,
      status: 'Invited',
      department: inviteDepartment.trim() || 'General',
      joinedDate: todayIso,
    };

    setMembers((prev) => [newMember, ...prev]);
    setInviteName('');
    setInviteEmail('');
    setInviteRole('Member');
    setInviteDepartment('Engineering');
    setInviteError('');
    setIsInviteOpen(false);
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
            {workspace} Members
          </h1>
          <Badge label={`${counts.active} Active`} variant="success" />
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

      <main style={{ maxWidth: '1020px', margin: '0 auto', padding: '2rem 1.5rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <div>
            <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.35rem', color: '#0f172a' }}>
              Organization &amp; Team Directory
            </h2>
            <p style={{ margin: 0, fontSize: '0.9rem', color: '#64748b' }}>
              {counts.total} total members · {counts.active} active · {counts.invited} pending invite
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setInviteError('');
              setIsInviteOpen(true);
            }}
            style={{
              padding: '0.55rem 1rem',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#0284c7',
              color: '#ffffff',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            + Invite Member
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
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
            placeholder="Search members by name, email, or department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ ...INPUT_STYLES, flex: '1 1 240px' }}
          />
          <select
            aria-label="Filter members by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'All' | MemberRole)}
            style={{
              padding: '0.5rem 0.7rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#f8fafc',
              color: '#334155',
              fontSize: '0.85rem',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            {ROLE_FILTER_OPTIONS.map((role) => (
              <option key={role} value={role}>
                {role === 'All' ? 'All Roles' : role}
              </option>
            ))}
          </select>
        </div>

        {filteredMembers.length === 0 ? (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <EmptyState
              title="No matching members"
              description="Try adjusting your search or role filter to find someone in this workspace."
              actionLabel="Clear Filters"
              onAction={() => {
                setSearchQuery('');
                setRoleFilter('All');
              }}
            />
          </div>
        ) : (
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              overflowX: 'auto',
            }}
          >
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                minWidth: '720px',
                textAlign: 'left',
              }}
            >
              <thead>
                <tr
                  style={{
                    backgroundColor: '#f8fafc',
                    borderBottom: '1px solid #e2e8f0',
                    fontSize: '0.78rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    color: '#64748b',
                  }}
                >
                  <th style={{ padding: '0.85rem 1rem' }}>Member</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Department</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Role</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Joined</th>
                  <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((member) => (
                  <tr
                    key={member.id}
                    style={{
                      borderBottom: '1px solid #f1f5f9',
                      fontSize: '0.875rem',
                    }}
                  >
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>
                        {member.name}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                        {member.email}
                      </div>
                    </td>
                    <td style={{ padding: '0.85rem 1rem', color: '#334155' }}>
                      {member.department}
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Badge
                          label={member.role}
                          variant={ROLE_BADGE_MAP[member.role]}
                        />
                        <select
                          aria-label={`Change role for ${member.name}`}
                          value={member.role}
                          onChange={(e) =>
                            handleRoleChange(
                              member.id,
                              e.target.value as MemberRole
                            )
                          }
                          style={{
                            padding: '0.25rem 0.45rem',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1',
                            backgroundColor: '#f8fafc',
                            color: '#334155',
                            fontSize: '0.78rem',
                            cursor: 'pointer',
                          }}
                        >
                          {ROLE_OPTIONS.map((role) => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <Badge
                        label={member.status}
                        variant={STATUS_BADGE_MAP[member.status]}
                      />
                    </td>
                    <td style={{ padding: '0.85rem 1rem', color: '#64748b' }}>
                      {member.joinedDate}
                    </td>
                    <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                      <button
                        type="button"
                        disabled={member.role === 'Owner'}
                        onClick={() => handleRemoveMember(member.id)}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: member.role === 'Owner' ? '#cbd5e1' : '#b91c1c',
                          cursor: member.role === 'Owner' ? 'not-allowed' : 'pointer',
                          fontSize: '0.82rem',
                          fontWeight: 500,
                        }}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      <Modal
        isOpen={isInviteOpen}
        title="Invite Team Member"
        onClose={() => setIsInviteOpen(false)}
      >
        <form
          onSubmit={handleInviteSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
        >
          <div>
            <label
              htmlFor="inviteName"
              style={{
                display: 'block',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '0.3rem',
              }}
            >
              Full Name
            </label>
            <input
              id="inviteName"
              type="text"
              placeholder="e.g. Karthik Rao"
              value={inviteName}
              onChange={(e) => {
                setInviteName(e.target.value);
                if (inviteError) setInviteError('');
              }}
              style={INPUT_STYLES}
            />
          </div>

          <div>
            <label
              htmlFor="inviteEmail"
              style={{
                display: 'block',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '0.3rem',
              }}
            >
              Email Address
            </label>
            <input
              id="inviteEmail"
              type="email"
              placeholder="e.g. karthik@acmeworkspace.dev"
              value={inviteEmail}
              onChange={(e) => {
                setInviteEmail(e.target.value);
                if (inviteError) setInviteError('');
              }}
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
                htmlFor="inviteRole"
                style={{
                  display: 'block',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: '#334155',
                  marginBottom: '0.3rem',
                }}
              >
                Role
              </label>
              <select
                id="inviteRole"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as MemberRole)}
                style={{ ...INPUT_STYLES, backgroundColor: '#ffffff' }}
              >
                {ROLE_OPTIONS.filter((r) => r !== 'Owner').map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="inviteDepartment"
                style={{
                  display: 'block',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: '#334155',
                  marginBottom: '0.3rem',
                }}
              >
                Department
              </label>
              <input
                id="inviteDepartment"
                type="text"
                placeholder="e.g. Engineering"
                value={inviteDepartment}
                onChange={(e) => setInviteDepartment(e.target.value)}
                style={INPUT_STYLES}
              />
            </div>
          </div>

          {inviteError && (
            <p style={{ margin: 0, fontSize: '0.8rem', color: '#b91c1c' }}>
              {inviteError}
            </p>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '0.5rem',
              marginTop: '0.25rem',
            }}
          >
            <button
              type="button"
              onClick={() => setIsInviteOpen(false)}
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
              Send Invite
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};