import React, { useMemo, useState } from 'react';
import { Edit2, Eye, PlusCircle, Power, ShieldAlert } from 'lucide-react';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { DemoUser, EngineeringBranch, UserRole } from '@/types';
import { formatDate, formatDateTime } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { DataTable, TableColumn } from '@/components/common/DataTable';
import { Modal } from '@/components/common/Modal';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { AdminLayout } from './AdminLayout';

export const AdminUsersPage: React.FC<{ lockedRole?: UserRole; pageTitle?: string }> = ({
  lockedRole,
  pageTitle,
}) => {
  const { dataset, createUserByAdmin, updateUserStatus, updateUserByAdmin } = useDemoData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>(lockedRole ?? 'ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const [viewUser, setViewUser] = useState<DemoUser | null>(null);
  const [editUser, setEditUser] = useState<DemoUser | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editDept, setEditDept] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('STUDENT');

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('Mitaoe@123');
  const [newRole, setNewRole] = useState<UserRole>(lockedRole ?? 'FACULTY');
  const [newDept, setNewDept] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newBranch, setNewBranch] = useState<EngineeringBranch>('Computer Engineering');

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      createUserByAdmin({
        name: newName,
        email: newEmail,
        password: newPassword,
        role: newRole,
        departmentOrTitle: newDept || newRole,
        phone: newPhone || undefined,
        assignedBranch: newRole === 'FACULTY' ? newBranch : undefined,
      });
      setCreateOpen(false);
      setNewName('');
      setNewEmail('');
      setNewDept('');
      setNewPhone('');
      showToast('User account created', 'success', `${newName} (${newRole})`);
    } catch (err) {
      showToast('Unable to create user', 'error', err instanceof Error ? err.message : 'Error');
    }
  };

  const activeRoleFilter = lockedRole ?? roleFilter;

  const filtered = useMemo(() => {
    return dataset.users.filter((u) => {
      if (activeRoleFilter !== 'ALL' && u.role !== activeRoleFilter) return false;
      if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;
      if (search.trim()) {
        const hay = `${u.name} ${u.email} ${u.role} ${u.departmentOrTitle ?? ''}`.toLowerCase();
        if (!hay.includes(search.toLowerCase())) return false;
      }
      return true;
    });
  }, [dataset.users, activeRoleFilter, statusFilter, search]);

  const openEdit = (u: DemoUser) => {
    setEditUser(u);
    setEditName(u.name);
    setEditPhone(u.phone || '');
    setEditDept(u.departmentOrTitle || '');
    setEditRole(u.role);
  };

  const handleToggleStatus = (u: DemoUser) => {
    const next = u.status === 'Active' ? 'Inactive' : 'Active';
    try {
      updateUserStatus(u.id, next);
      showToast(`User ${next}`, next === 'Active' ? 'success' : 'warning', `${u.name} (${u.role})`);
    } catch (err) {
      showToast('Cannot update status', 'error', err instanceof Error ? err.message : 'Error');
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;
    try {
      updateUserByAdmin(editUser.id, {
        name: editName.trim(),
        phone: editPhone.trim(),
        departmentOrTitle: editDept.trim(),
        role: editRole,
      });
      setEditUser(null);
      showToast('User account updated', 'success', editName);
    } catch (err) {
      showToast('Update error', 'error', err instanceof Error ? err.message : 'Error');
    }
  };

  const columns: TableColumn<DemoUser>[] = [
    {
      key: 'name',
      header: 'Name & Email',
      render: (u) => (
        <div>
          <p className="font-bold text-[#14264B]">{u.name}</p>
          <p className="text-xs font-mono text-[#667085]">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => <Badge status={u.role}>{u.role}</Badge>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (u) => <Badge status={u.status}>{u.status}</Badge>,
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (u) => <span className="text-xs tabular-nums">{formatDate(u.createdAt)}</span>,
    },
    {
      key: 'lastActiveAt',
      header: 'Last Activity',
      render: (u) => (
        <span className="text-xs text-slate-500 tabular-nums">{formatDateTime(u.lastActiveAt)}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (u) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button variant="outline" size="xs" onClick={() => setViewUser(u)}>
            <Eye className="h-3.5 w-3.5" /> View
          </Button>
          <Button variant="outline" size="xs" onClick={() => openEdit(u)}>
            <Edit2 className="h-3.5 w-3.5" /> Edit
          </Button>
          <Button
            variant={u.status === 'Active' ? 'ghost' : 'success'}
            size="xs"
            className={u.status === 'Active' ? 'text-rose-600 hover:bg-rose-50' : ''}
            onClick={() => handleToggleStatus(u)}
          >
            <Power className="h-3.5 w-3.5" /> {u.status === 'Active' ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
              {pageTitle || 'User Management'}
            </h1>
            <p className="text-xs text-[#667085]">
              Create, edit, activate, or deactivate institutional portal accounts across all roles.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
            <PlusCircle className="h-4 w-4" /> Add User
          </Button>
        </div>

        <SearchFilterBar
          search={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          searchPlaceholder="Search by name, email, or department..."
          filters={[
            ...(lockedRole
              ? []
              : [
                  {
                    id: 'roleFilter',
                    label: 'Role filter',
                    value: roleFilter,
                    onChange: (v: string) => {
                      setRoleFilter(v);
                      setPage(1);
                    },
                    options: [
                      { label: 'All Roles', value: 'ALL' },
                      { label: 'STUDENT', value: 'STUDENT' },
                      { label: 'FACULTY', value: 'FACULTY' },
                      { label: 'RECRUITER', value: 'RECRUITER' },
                      { label: 'TPO', value: 'TPO' },
                      { label: 'SUPER_ADMIN', value: 'SUPER_ADMIN' },
                    ],
                  },
                ]),
            {
              id: 'statusFilter',
              label: 'Status filter',
              value: statusFilter,
              onChange: (v) => {
                setStatusFilter(v);
                setPage(1);
              },
              options: [
                { label: 'All Statuses', value: 'ALL' },
                { label: 'Active', value: 'Active' },
                { label: 'Inactive', value: 'Inactive' },
              ],
            },
          ]}
        />

        <DataTable
          data={filtered}
          columns={columns}
          keyExtractor={(u) => u.id}
          page={page}
          pageSize={8}
          onPageChange={setPage}
          mobileCardRender={(u) => (
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-[#141D49]">{u.name}</p>
                  <p className="text-xs font-mono text-slate-500">{u.email}</p>
                </div>
                <div className="flex gap-1">
                  <Badge status={u.role}>{u.role}</Badge>
                  <Badge status={u.status}>{u.status}</Badge>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="xs" onClick={() => setViewUser(u)}>
                  View
                </Button>
                <Button variant="outline" size="xs" onClick={() => openEdit(u)}>
                  Edit
                </Button>
                <Button
                  variant={u.status === 'Active' ? 'ghost' : 'success'}
                  size="xs"
                  className={u.status === 'Active' ? 'text-rose-600' : ''}
                  onClick={() => handleToggleStatus(u)}
                >
                  {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                </Button>
              </div>
            </div>
          )}
        />
      </div>

      {/* View Modal */}
      <Modal
        open={Boolean(viewUser)}
        onClose={() => setViewUser(null)}
        title={viewUser?.name || ''}
        subtitle={viewUser?.email}
        size="sm"
        footer={
          <Button variant="primary" size="sm" onClick={() => setViewUser(null)}>
            Close
          </Button>
        }
      >
        {viewUser && (
          <div className="space-y-3 text-xs">
            <div className="flex gap-2">
              <Badge status={viewUser.role}>{viewUser.role}</Badge>
              <Badge status={viewUser.status}>{viewUser.status}</Badge>
            </div>
            <p>
              <strong>Title / Dept:</strong> {viewUser.departmentOrTitle || '—'}
            </p>
            <p>
              <strong>Phone:</strong> {viewUser.phone || '—'}
            </p>
            <p>
              <strong>Created:</strong> {formatDateTime(viewUser.createdAt)}
            </p>
            <p>
              <strong>Last Activity:</strong> {formatDateTime(viewUser.lastActiveAt)}
            </p>
          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={Boolean(editUser)}
        onClose={() => setEditUser(null)}
        title={`Edit User: ${editUser?.name || ''}`}
        subtitle="Admin-controlled profile & role simulation"
        size="md"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900 border border-amber-200 flex items-start gap-2">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>
              In production Auth Service (:8081), normal users cannot assign themselves privileged
              roles. Only Super Admin controls role assignment here.
            </span>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Full Name</label>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-700">Phone</label>
              <input
                type="text"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Assigned Role</label>
              <select
                value={editRole}
                onChange={(e) => setEditRole(e.target.value as UserRole)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="STUDENT">STUDENT</option>
                <option value="FACULTY">FACULTY</option>
                <option value="RECRUITER">RECRUITER</option>
                <option value="TPO">TPO</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Department / Designation</label>
            <input
              type="text"
              value={editDept}
              onChange={(e) => setEditDept(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setEditUser(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add User Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Provision New Portal Account"
        subtitle="Create a Student, Faculty Coordinator, Recruiter, TPO, or Admin user"
        size="md"
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#202B3C]">Full Name</label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g., Prof. Snehal Kulkarni"
              className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-[#202B3C]">Institutional Email</label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="user@mitaoe.test"
                className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#202B3C]">Initial Password</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-[#202B3C]">Role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm"
              >
                <option value="STUDENT">STUDENT</option>
                <option value="FACULTY">FACULTY</option>
                <option value="RECRUITER">RECRUITER</option>
                <option value="TPO">TPO</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#202B3C]">Phone</label>
              <input
                type="text"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm"
              />
            </div>
          </div>
          {newRole === 'FACULTY' && (
            <div>
              <label className="block text-xs font-bold text-[#202B3C]">Assigned Department Branch</label>
              <select
                value={newBranch}
                onChange={(e) => setNewBranch(e.target.value as EngineeringBranch)}
                className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm"
              >
                <option value="Computer Engineering">Computer Engineering</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Electronics & Telecommunication">Electronics &amp; Telecommunication</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
                <option value="Chemical Engineering">Chemical Engineering</option>
                <option value="Civil Engineering">Civil Engineering</option>
              </select>
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-[#202B3C]">Department / Designation</label>
            <input
              type="text"
              value={newDept}
              onChange={(e) => setNewDept(e.target.value)}
              placeholder="e.g., School of Computer Engineering"
              className="mt-1 w-full rounded-lg border border-[#E2E7EE] px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Create User
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
};
