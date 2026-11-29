import { FormEvent, useState } from 'react';
import {
  Check,
  Flag,
  Inbox,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
} from 'lucide-react';
import { formatTimestamp } from '../../utils/formatters';
import {
  ALL_ADMIN_PERMISSIONS,
  type AdminActor,
  type AdminPermission,
  type AdminRole,
  type ContactSubmissionItem,
  type ModerationReportItem,
  ROLE_PERMISSION_DEFAULTS,
  type SafePublicUserItem,
  type SafeStaffItem,
} from './adminTypes';

interface AdminUsersStaffTabProps {
  mode: 'users' | 'staff' | 'support';
  actor: AdminActor;
  users: SafePublicUserItem[];
  staffAccounts: SafeStaffItem[];
  contactMessages: ContactSubmissionItem[];
  moderationReports: ModerationReportItem[];
  onApiCall: (url: string, options: RequestInit, successMsg?: string) => Promise<boolean>;
}

export function AdminUsersStaffTab({
  mode,
  actor,
  users,
  staffAccounts,
  contactMessages,
  moderationReports,
  onApiCall,
}: AdminUsersStaffTabProps) {
  // Users filter & confirmation modal state
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [confirmUserTarget, setConfirmUserTarget] = useState<SafePublicUserItem | null>(null);
  const [suspendReason, setSuspendReason] = useState('');

  // Staff creation/edit state (Super Admin only)
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffRole, setStaffRole] = useState<AdminRole>('editor');
  const [staffPerms, setStaffPerms] = useState<AdminPermission[]>(ROLE_PERMISSION_DEFAULTS.editor);
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [confirmDeleteStaff, setConfirmDeleteStaff] = useState<SafeStaffItem | null>(null);

  // Support / Moderation state
  const [supportSubTab, setSupportSubTab] = useState<'inbox' | 'reports'>('inbox');
  const [inboxFilter, setInboxFilter] = useState<'all' | ContactSubmissionItem['status']>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const toggleStaffPermission = (perm: AdminPermission) => {
    setStaffPerms((prev) => (prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]));
  };

  const handleStaffRoleSelect = (role: AdminRole) => {
    setStaffRole(role);
    setStaffPerms([...ROLE_PERMISSION_DEFAULTS[role]]);
  };

  const handleStaffSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const ok = editingStaffId
      ? await onApiCall(
          `/api/admin/staff/${encodeURIComponent(editingStaffId)}`,
          {
            method: 'PATCH',
            body: JSON.stringify({
              name: staffName.trim(),
              role: staffRole,
              permissions: staffPerms,
            }),
          },
          'Staff role & permissions updated.',
        )
      : await onApiCall(
          '/api/admin/staff',
          {
            method: 'POST',
            body: JSON.stringify({
              name: staffName.trim(),
              email: staffEmail.trim(),
              password: staffPassword,
              role: staffRole,
              permissions: staffPerms,
            }),
          },
          'Staff account created.',
        );
    setBusy(false);
    if (ok) {
      setEditingStaffId(null);
      setStaffName('');
      setStaffEmail('');
      setStaffPassword('');
    }
  };

  if (mode === 'users') {
    const q = userSearch.trim().toLowerCase();
    const visibleUsers = users.filter((u) => {
      if (userFilter !== 'all' && u.status !== userFilter) return false;
      if (q && !u.name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) return false;
      return true;
    });

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
              Registered Website Users
            </h2>
            <p className="text-xs text-[#FFFFFF] mt-0.5">
              Public members registered via /dashboard (always role: user). Suspend or reactivate accounts safely.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'active', 'suspended'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setUserFilter(f)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md capitalize ${
                  userFilter === f
                    ? 'bg-[#15803D] text-[#FFFFFF]'
                    : 'bg-zinc-900 text-[#FFFFFF] hover:text-[#22C55E]'
                }`}
              >
                {f}
              </button>
            ))}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#FFFFFF] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search user name/email..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg bg-zinc-900 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-x-auto">
          {visibleUsers.length === 0 ? (
            <div className="p-10 text-center text-xs text-[#FFFFFF]">
              No public user accounts found matching this filter. Members can register from /dashboard.
            </div>
          ) : (
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-zinc-800 text-[#3B82F6]">
                  <th className="py-3 px-4 font-semibold">User</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Joined</th>
                  <th className="py-3 px-4 font-semibold">Last Login</th>
                  <th className="py-3 px-4 font-semibold text-right">Reports</th>
                  <th className="py-3 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {visibleUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-zinc-800/40">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#3B82F6]">{u.name}</div>
                      <div className="text-[#FFFFFF]">{u.email}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={u.status === 'active' ? 'font-semibold text-[#22C55E]' : 'font-semibold text-[#EF4444]'}>
                        {u.status === 'active' ? 'Active' : 'Suspended'}
                      </span>
                      {u.suspensionReason && (
                        <div className="text-[11px] text-[#EF4444]">{u.suspensionReason}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-[#FFFFFF]">
                      {formatTimestamp(u.joinedAt)}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-[#FFFFFF]">
                      {u.lastLoginAt ? formatTimestamp(u.lastLoginAt) : '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#FFFFFF]">
                      {u.reportCount}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmUserTarget(u);
                          setSuspendReason('');
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border font-semibold ${
                          u.status === 'active'
                            ? 'border-[#EF4444]/50 text-[#EF4444] hover:bg-zinc-950'
                            : 'border-[#22C55E]/50 text-[#22C55E] hover:bg-zinc-950'
                        }`}
                      >
                        {u.status === 'active' ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                        <span>{u.status === 'active' ? 'Suspend' : 'Reactivate'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Confirmation Modal */}
        {confirmUserTarget && (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4 text-xs">
              <div className="flex items-center gap-2 text-base font-bold text-[#EF4444]">
                <ShieldAlert className="w-5 h-5 text-[#EF4444]" />
                <span>
                  {confirmUserTarget.status === 'active' ? 'Confirm Account Suspension' : 'Reactivate Member Account'}
                </span>
              </div>
              <p className="text-[#FFFFFF]">
                User: <span className="font-semibold text-[#3B82F6]">{confirmUserTarget.name}</span> ({confirmUserTarget.email})
              </p>
              {confirmUserTarget.status === 'active' && (
                <div>
                  <label className="block font-semibold text-[#FFFFFF] mb-1">
                    Reason (recorded in audit trail)
                  </label>
                  <input
                    type="text"
                    value={suspendReason}
                    onChange={(e) => setSuspendReason(e.target.value)}
                    placeholder="e.g. Repeated spam submissions"
                    className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                  />
                </div>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmUserTarget(null)}
                  className="px-3.5 py-2 rounded-lg border border-zinc-700 text-[#FFFFFF]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const target = confirmUserTarget;
                    setConfirmUserTarget(null);
                    await onApiCall(
                      `/api/admin/users/${encodeURIComponent(target.id)}`,
                      {
                        method: 'PATCH',
                        body: JSON.stringify({
                          status: target.status === 'active' ? 'suspended' : 'active',
                          reason: suspendReason.trim(),
                        }),
                      },
                      target.status === 'active' ? 'User suspended.' : 'User reactivated.',
                    );
                  }}
                  className={`px-3.5 py-2 rounded-lg font-semibold ${
                    confirmUserTarget.status === 'active'
                      ? 'bg-[#B91C1C] text-[#FFFFFF] hover:bg-[#991B1B]'
                      : 'bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534]'
                  }`}
                >
                  {confirmUserTarget.status === 'active' ? 'Confirm Suspend' : 'Confirm Reactivate'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (mode === 'staff') {
    const isSuper = actor.role === 'super_admin';
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
            Admin Staff &amp; Role-Based Access Control (RBAC)
          </h2>
          <p className="text-xs text-[#FFFFFF] mt-0.5">
            Only Super Admin may create, modify, suspend, or remove staff accounts. Public admin registration does not exist.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {isSuper && (
            <form
              onSubmit={handleStaffSubmit}
              className="lg:col-span-5 rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3.5 text-xs"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#3B82F6] flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-[#22C55E]" />
                  <span>{editingStaffId ? 'Edit Staff Permissions' : 'Invite / Add Staff Member'}</span>
                </h3>
                {editingStaffId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingStaffId(null);
                      setStaffName('');
                      setStaffEmail('');
                    }}
                    className="text-[#EF4444] hover:underline font-semibold"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <div>
                <label className="block font-semibold text-[#FFFFFF] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
                />
              </div>

              {!editingStaffId && (
                <>
                  <div>
                    <label className="block font-semibold text-[#FFFFFF] mb-1">Staff Email *</label>
                    <input
                      type="email"
                      required
                      value={staffEmail}
                      onChange={(e) => setStaffEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#FFFFFF] mb-1">Temporary Password (min 8 chars) *</label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={staffPassword}
                      onChange={(e) => setStaffPassword(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block font-semibold text-[#FFFFFF] mb-1">Role Preset</label>
                <select
                  value={staffRole}
                  onChange={(e) => handleStaffRoleSelect(e.target.value as AdminRole)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF]"
                >
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                  <option value="moderator">Moderator</option>
                  <option value="analyst">Analyst</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>

              <div>
                <div className="font-semibold text-[#FFFFFF] mb-1.5">Module Permissions</div>
                <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto p-2 rounded-lg bg-zinc-950 border border-zinc-800">
                  {ALL_ADMIN_PERMISSIONS.map((p) => (
                    <label key={p.id} className="flex items-center gap-1.5 cursor-pointer text-[11px] text-[#FFFFFF]">
                      <input
                        type="checkbox"
                        checked={staffPerms.includes(p.id)}
                        onChange={() => toggleStaffPermission(p.id)}
                        className="accent-[#22C55E]"
                      />
                      <span className="truncate">{p.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#15803D] text-[#FFFFFF] hover:bg-[#166534] disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                <span>{busy ? 'Saving...' : editingStaffId ? 'Update Staff Permissions' : 'Create Staff Account'}</span>
              </button>
            </form>
          )}

          <div className={`${isSuper ? 'lg:col-span-7' : 'lg:col-span-12'} rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-3`}>
            <h3 className="text-sm font-semibold text-[#3B82F6]">
              Staff Directory ({staffAccounts.length})
            </h3>
            <div className="divide-y divide-zinc-800 text-xs">
              {staffAccounts.map((st) => (
                <div key={st.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-[#FFFFFF]">{st.name}</span>
                      <span className="font-semibold text-[#22C55E] uppercase">{st.role}</span>
                      {st.mfaEnabled && <span className="text-[#3B82F6] font-medium">2FA Active</span>}
                      {st.status === 'suspended' && <span className="text-[#EF4444] font-semibold">Suspended</span>}
                    </div>
                    <div className="text-[#FFFFFF]">{st.email}</div>
                    <div className="text-[11px] text-[#FFFFFF] font-mono">
                      {st.permissions.length} permissions · Last login: {st.lastLoginAt ? formatTimestamp(st.lastLoginAt) : '—'}
                    </div>
                  </div>
                  {isSuper && st.id !== actor.id && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingStaffId(st.id);
                          setStaffName(st.name);
                          setStaffEmail(st.email);
                          setStaffRole(st.role);
                          setStaffPerms([...st.permissions]);
                        }}
                        className="px-2.5 py-1 rounded-md border border-zinc-700 text-[#FFFFFF] hover:border-[#22C55E]"
                      >
                        Edit Roles
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void onApiCall(
                            `/api/admin/staff/${encodeURIComponent(st.id)}`,
                            {
                              method: 'PATCH',
                              body: JSON.stringify({
                                status: st.status === 'active' ? 'suspended' : 'active',
                              }),
                            },
                            st.status === 'active' ? 'Staff account suspended.' : 'Staff account reactivated.',
                          )
                        }
                        className={`px-2.5 py-1 rounded-md border border-zinc-700 font-semibold ${
                          st.status === 'active'
                            ? 'text-[#EF4444] hover:border-[#EF4444]'
                            : 'text-[#22C55E] hover:border-[#22C55E]'
                        }`}
                      >
                        {st.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteStaff(st)}
                        className="p-1.5 rounded-md border border-zinc-700 text-[#EF4444] hover:border-[#EF4444]"
                        title="Remove staff"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {confirmDeleteStaff && (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
            <div className="w-full max-w-sm rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-4 text-xs">
              <div className="text-sm font-bold text-[#EF4444]">Remove Staff Account?</div>
              <p className="text-[#FFFFFF]">
                Permanently remove <span className="font-semibold">{confirmDeleteStaff.name}</span> ({confirmDeleteStaff.email})? All active sessions will end immediately.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteStaff(null)}
                  className="px-3 py-1.5 rounded-lg border border-zinc-700 text-[#FFFFFF]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const target = confirmDeleteStaff;
                    setConfirmDeleteStaff(null);
                    await onApiCall(
                      `/api/admin/staff/${encodeURIComponent(target.id)}`,
                      { method: 'DELETE' },
                      'Staff account removed.',
                    );
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] font-semibold"
                >
                  Remove Staff
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // SUPPORT & MODERATION MODE
  const visibleContacts = contactMessages.filter(
    (c) => inboxFilter === 'all' || c.status === inboxFilter,
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#22C55E]">
            Support Inbox &amp; Content Moderation Center
          </h2>
          <p className="text-xs text-[#FFFFFF] mt-0.5">
            Review visitor contact messages, record admin response notes, and process reader moderation reports.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-zinc-800 p-0.5 text-xs bg-zinc-900">
          <button
            type="button"
            onClick={() => setSupportSubTab('inbox')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold ${
              supportSubTab === 'inbox' ? 'bg-[#15803D] text-[#FFFFFF]' : 'text-[#FFFFFF]'
            }`}
          >
            <Inbox className="w-3.5 h-3.5" />
            <span>Contact Inbox ({contactMessages.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSupportSubTab('reports')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold ${
              supportSubTab === 'reports' ? 'bg-[#15803D] text-[#FFFFFF]' : 'text-[#FFFFFF]'
            }`}
          >
            <Flag className="w-3.5 h-3.5" />
            <span>Moderation Reports ({moderationReports.length})</span>
          </button>
        </div>
      </div>

      {supportSubTab === 'inbox' ? (
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'unread', 'in_review', 'resolved', 'spam'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setInboxFilter(st)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md capitalize ${
                  inboxFilter === st
                    ? 'bg-[#15803D] text-[#FFFFFF]'
                    : 'bg-zinc-950 text-[#FFFFFF] border border-zinc-800'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>

          {visibleContacts.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#FFFFFF] border border-dashed border-zinc-800 rounded-lg">
              No messages in this inbox filter.
            </div>
          ) : (
            <div className="divide-y divide-zinc-800 text-xs">
              {visibleContacts.map((m) => (
                <div key={m.id} className="py-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-[#3B82F6]">{m.subject}</span>
                      <span className={m.status === 'unread' || m.status === 'spam' ? 'text-[#EF4444] font-semibold' : 'text-[#22C55E] font-semibold'}>
                        {m.status}
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-[#FFFFFF]">{formatTimestamp(m.receivedAt)}</span>
                  </div>
                  <div className="text-[#FFFFFF]">
                    From: <span className="text-[#FFFFFF] font-semibold">{m.name}</span> ({m.email})
                  </div>
                  <p className="text-[#FFFFFF] leading-relaxed">{m.message}</p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={noteDrafts[m.id] ?? m.adminNote ?? ''}
                      onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [m.id]: e.target.value }))}
                      placeholder="Internal resolution note..."
                      className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-800 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                    />
                    {(['in_review', 'resolved', 'spam'] as const).map((nextSt) => (
                      <button
                        key={nextSt}
                        type="button"
                        onClick={() =>
                          void onApiCall(
                            `/api/admin/contacts/${encodeURIComponent(m.id)}`,
                            {
                              method: 'PATCH',
                              body: JSON.stringify({
                                status: nextSt,
                                adminNote: noteDrafts[m.id] ?? m.adminNote ?? '',
                              }),
                            },
                            `Contact marked as ${nextSt}.`,
                          )
                        }
                        className="px-2.5 py-1.5 rounded-md border border-zinc-700 text-[#FFFFFF] hover:border-[#22C55E] capitalize font-semibold"
                      >
                        {nextSt.replace('_', ' ')}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        void onApiCall(
                          `/api/admin/contacts/${encodeURIComponent(m.id)}`,
                          { method: 'DELETE' },
                          'Contact deleted.',
                        )
                      }
                      className="p-1.5 rounded-md border border-zinc-700 text-[#EF4444] hover:border-[#EF4444]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-4">
          {moderationReports.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#FFFFFF] border border-dashed border-zinc-800 rounded-lg">
              No reader moderation reports queued right now.
            </div>
          ) : (
            <div className="divide-y divide-zinc-800 text-xs">
              {moderationReports.map((r) => (
                <div key={r.id} className="py-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#22C55E] uppercase">{r.targetType}</span>
                      <span className="font-semibold text-sm text-[#3B82F6]">{r.targetLabel || r.targetId}</span>
                      <span className={r.status === 'pending' ? 'text-[#EF4444] font-semibold' : 'text-[#22C55E] font-semibold'}>
                        {r.status}
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-[#FFFFFF]">{formatTimestamp(r.createdAt)}</span>
                  </div>
                  <p className="text-[#FFFFFF]">{r.reason} {r.details}</p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={noteDrafts[r.id] ?? r.moderationNote ?? ''}
                      onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [r.id]: e.target.value }))}
                      placeholder="Moderation decision note..."
                      className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-800 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65"
                    />
                    {(['reviewed', 'action_taken', 'dismissed'] as const).map((nextSt) => (
                      <button
                        key={nextSt}
                        type="button"
                        onClick={() =>
                          void onApiCall(
                            `/api/admin/reports/${encodeURIComponent(r.id)}`,
                            {
                              method: 'PATCH',
                              body: JSON.stringify({
                                status: nextSt,
                                moderationNote: noteDrafts[r.id] ?? r.moderationNote ?? '',
                              }),
                            },
                            `Report marked ${nextSt}.`,
                          )
                        }
                        className="px-2.5 py-1.5 rounded-md border border-zinc-700 text-[#FFFFFF] hover:border-[#22C55E] capitalize font-semibold"
                      >
                        {nextSt.replace('_', ' ')}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        void onApiCall(
                          `/api/admin/reports/${encodeURIComponent(r.id)}`,
                          { method: 'DELETE' },
                          'Report deleted.',
                        )
                      }
                      className="p-1.5 rounded-md border border-zinc-700 text-[#EF4444] hover:border-[#EF4444]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
