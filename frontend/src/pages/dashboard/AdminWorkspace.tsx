import React, { useEffect, useState } from 'react';
import { sileo } from 'sileo';
import api from '../../services/api';
import { User } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';
import {
  UserCheck,
  UserX,
  UserPlus,
  Search,
  Filter,
  X,
  Plus,
  Key,
} from 'lucide-react';

interface AdminWorkspaceProps {
  currentTab: string;
}

export const AdminWorkspace: React.FC<AdminWorkspaceProps> = ({ currentTab }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [roleToAssign, setRoleToAssign] = useState('auditor');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'disabled'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [isLoading, setIsLoading] = useState(true);

  // Create User Modal state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    username: '',
    email: '',
    password: '',
    role: 'student',
    student_code: '',
    full_name: '',
    phone: '',
    address: '',
  });

  // Reset Password Modal state
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetNewPassword, setResetNewPassword] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = async (user: User) => {
    const newStatus = !user.is_active;
    try {
      await api.put(`/admin/users/${user.id}/status`, { is_active: newStatus });
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, is_active: newStatus } : u))
      );
      sileo.success({
        title: 'Account Status Updated',
        description: `Account '${user.username}' status set to ${newStatus ? 'ACTIVE' : 'DISABLED'}.`
      });
    } catch (err: any) {
      sileo.error({
        title: 'Update Failed',
        description: err.response?.data?.detail || 'Failed to update account status.'
      });
    }
  };

  const handleAssignRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      const res = await api.post(`/admin/users/${selectedUser.id}/roles`, {
        role_name: roleToAssign,
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === selectedUser.id ? res.data : u))
      );
      setIsRoleModalOpen(false);
      sileo.success({
        title: 'Role Assigned (T16)',
        description: `Role '${roleToAssign}' successfully assigned to '${selectedUser.username}'.`
      });
    } catch (err: any) {
      sileo.error({
        title: 'Assignment Failed',
        description: err.response?.data?.detail || 'Failed to assign role.'
      });
    }
  };

  const handleRevokeRole = async (user: User, roleName: string) => {
    try {
      const res = await api.delete(`/admin/users/${user.id}/roles/${roleName}`);
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? res.data : u))
      );
      sileo.success({
        title: 'Role Revoked',
        description: `Role '${roleName}' revoked from '${user.username}'.`
      });
    } catch (err: any) {
      sileo.error({
        title: 'Revocation Failed',
        description: err.response?.data?.detail || 'Failed to revoke role.'
      });
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        username: createForm.username.trim(),
        email: createForm.email.trim(),
        password: createForm.password,
        roles: [createForm.role],
      };
      if (createForm.role === 'student') {
        payload.student_code = createForm.student_code.trim() || undefined;
        payload.full_name = createForm.full_name.trim() || createForm.username.trim();
        payload.phone = createForm.phone.trim() || undefined;
        payload.address = createForm.address.trim() || undefined;
      }
      const res = await api.post('/admin/users', payload);
      setUsers((prev) => [res.data, ...prev]);
      setIsCreateModalOpen(false);
      setCreateForm({
        username: '',
        email: '',
        password: '',
        role: 'student',
        student_code: '',
        full_name: '',
        phone: '',
        address: '',
      });
      sileo.success({
        title: 'User Created',
        description: `Account '${res.data.username}' provisioned with role '${createForm.role}'.`
      });
    } catch (err: any) {
      sileo.error({
        title: 'User Creation Failed',
        description: err.response?.data?.detail || 'Failed to create user account.'
      });
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !resetNewPassword) return;
    try {
      await api.post(`/admin/users/${selectedUser.id}/reset-password`, {
        new_password: resetNewPassword,
      });
      setIsResetModalOpen(false);
      setResetNewPassword('');
      sileo.success({
        title: 'Password Reset',
        description: `Password for '${selectedUser.username}' reset successfully. Prior sessions revoked.`
      });
    } catch (err: any) {
      sileo.error({
        title: 'Reset Failed',
        description: err.response?.data?.detail || 'Failed to reset password.'
      });
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      u.username.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q);
    const matchesRole =
      roleFilter === 'all' ||
      u.roles?.some((r) => r.name.toLowerCase() === roleFilter.toLowerCase());
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && u.is_active) ||
      (statusFilter === 'disabled' && !u.is_active);
    return matchesSearch && matchesRole && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 bg-surface rounded-card border border-borderDefault shadow-soft">
        <p className="text-xs text-neutral-400">Loading administrative console...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* DASHBOARD TAB */}
      {(currentTab === 'dashboard' || !currentTab) && (
        <div className="space-y-5">
          <div className="bg-surface rounded-card border border-borderDefault p-6 shadow-soft flex items-center justify-between">
            <div>
              <h2 className="font-heading text-2xl font-bold text-dark">System Administration Console</h2>
              <p className="text-xs text-neutral-500 mt-1">
                Manage user identity lifecycles, assign access-control roles, and enforce security policies.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-surface rounded-card border border-borderDefault p-5 shadow-soft">
              <span className="text-xs font-medium text-neutral-500">Total User Accounts</span>
              <p className="font-heading text-3xl font-bold text-dark mt-2">{users.length}</p>
            </div>
            <div className="bg-surface rounded-card border border-borderDefault p-5 shadow-soft">
              <span className="text-xs font-medium text-neutral-500">Active Accounts</span>
              <p className="font-heading text-3xl font-bold text-emerald-600 mt-2">
                {users.filter((u) => u.is_active).length}
              </p>
            </div>
            <div className="bg-surface rounded-card border border-borderDefault p-5 shadow-soft">
              <span className="text-xs font-medium text-neutral-500">Disabled Accounts (T03)</span>
              <p className="font-heading text-3xl font-bold text-red-600 mt-2">
                {users.filter((u) => !u.is_active).length}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* USER ACCOUNTS & ROLES TAB */}
      {(currentTab === 'users' || currentTab === 'roles' || currentTab === 'dashboard') && (
        <div className="bg-surface rounded-card border border-borderDefault shadow-soft overflow-hidden">
          <div className="p-5 border-b border-borderDefault flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading text-sm font-bold text-dark">User Account Governance</h3>
                <Badge variant="info">Admin Scoped</Badge>
              </div>
              <p className="text-xs text-neutral-500 mt-0.5">
                Toggle account status or assign additional access roles to support multi-role evaluation.
              </p>
            </div>

            {/* Search and Filters Toolbar */}
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="brand"
                size="sm"
                icon={<Plus className="w-3.5 h-3.5" />}
                onClick={() => setIsCreateModalOpen(true)}
              >
                Create User
              </Button>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search username, email..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="text-xs bg-subtle border border-borderDefault rounded-btn pl-8 pr-7 py-1.5 text-dark placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-brand w-52 transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setCurrentPage(1);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-dark"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Role Filter */}
              <div className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-neutral-400" />
                <select
                  value={roleFilter}
                  onChange={(e) => {
                    setRoleFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="text-xs bg-subtle border border-borderDefault rounded-btn px-2.5 py-1.5 text-dark focus:outline-none focus:ring-1 focus:ring-brand capitalize"
                >
                  <option value="all">All Roles</option>
                  <option value="student">Student</option>
                  <option value="lecturer">Lecturer</option>
                  <option value="registrar">Registrar</option>
                  <option value="auditor">Auditor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as any);
                  setCurrentPage(1);
                }}
                className="text-xs bg-subtle border border-borderDefault rounded-btn px-2.5 py-1.5 text-dark focus:outline-none focus:ring-1 focus:ring-brand"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active Only</option>
                <option value="disabled">Disabled Only</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-subtle text-neutral-500 font-medium border-b border-borderDefault">
                <tr>
                  <th className="py-3 px-5">Username</th>
                  <th className="py-3 px-5">Email Address</th>
                  <th className="py-3 px-5">Assigned Roles</th>
                  <th className="py-3 px-5">Account Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderDefault">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-neutral-400 font-sans">
                      No user accounts match your search and filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredUsers
                    .slice((currentPage - 1) * pageSize, currentPage * pageSize)
                    .map((u) => (
                    <tr key={u.id} className="hover:bg-subtle/50 transition-colors">
                      <td className="py-3.5 px-5 font-semibold text-dark flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-brand/10 text-brand flex items-center justify-center text-xs font-bold">
                          {u.username.slice(0, 2).toUpperCase()}
                        </div>
                        <span>{u.username}</span>
                      </td>
                      <td className="py-3.5 px-5 text-neutral-600">{u.email}</td>
                      <td className="py-3.5 px-5">
                        <div className="flex flex-wrap gap-1">
                          {u.roles?.map((r) => (
                            <span
                              key={r.id}
                              className="inline-flex items-center gap-1 bg-subtle text-neutral-700 border border-borderDefault rounded px-2 py-0.5 text-[11px] font-medium"
                            >
                              <span>{r.name}</span>
                              {u.roles && u.roles.length > 1 && (
                                <button
                                  type="button"
                                  title={`Revoke ${r.name}`}
                                  onClick={() => handleRevokeRole(u, r.name)}
                                  className="text-neutral-400 hover:text-red-600 transition-colors ml-0.5 text-xs font-bold leading-none"
                                >
                                  &times;
                                </button>
                              )}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-5">
                        {u.is_active ? (
                          <Badge variant="success">Active</Badge>
                        ) : (
                          <Badge variant="danger">Disabled</Badge>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          icon={<Key className="w-3.5 h-3.5" />}
                          onClick={() => {
                            setSelectedUser(u);
                            setResetNewPassword('');
                            setIsResetModalOpen(true);
                          }}
                        >
                          Reset Pwd
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          icon={<UserPlus className="w-3.5 h-3.5" />}
                          onClick={() => {
                            setSelectedUser(u);
                            setIsRoleModalOpen(true);
                          }}
                        >
                          Assign Role
                        </Button>
                        <Button
                          variant={u.is_active ? 'secondary' : 'brand'}
                          size="sm"
                          icon={u.is_active ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                          onClick={() => handleToggleStatus(u)}
                        >
                          {u.is_active ? 'Deactivate' : 'Activate'}
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalItems={filteredUsers.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setCurrentPage(1);
            }}
          />
        </div>
      )}

      {/* ASSIGN ROLE MODAL */}
      <Modal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        title="Assign Role to User"
        subtitle={`Target user: ${selectedUser?.username}`}
      >
        <form onSubmit={handleAssignRole} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-neutral-700 mb-1">Select Role to Assign</label>
            <select
              value={roleToAssign}
              onChange={(e) => setRoleToAssign(e.target.value)}
              className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none capitalize"
            >
              <option value="student">student</option>
              <option value="lecturer">lecturer</option>
              <option value="registrar">registrar</option>
              <option value="auditor">auditor</option>
              <option value="admin">admin</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-borderDefault">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsRoleModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="brand" size="sm">
              Confirm Assignment
            </Button>
          </div>
        </form>
      </Modal>

      {/* CREATE USER MODAL */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Provision New User Account"
        subtitle="Role-based account creation with automatic profile provisioning (DEC-01)"
      >
        <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-neutral-700 mb-1">Username *</label>
              <input
                type="text"
                required
                value={createForm.username}
                onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })}
                placeholder="e.g. john_doe"
                className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-neutral-700 mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={createForm.email}
                onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                placeholder="e.g. user@tdtu.edu.vn"
                className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-neutral-700 mb-1">Initial Password * (min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={createForm.password}
                onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                placeholder="••••••••"
                className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-neutral-700 mb-1">System Role *</label>
              <select
                value={createForm.role}
                onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none capitalize"
              >
                <option value="student">Student</option>
                <option value="lecturer">Lecturer</option>
                <option value="registrar">Registrar</option>
                <option value="auditor">Auditor</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
          </div>

          {/* Conditional Student Profile Fields */}
          {createForm.role === 'student' && (
            <div className="p-3 bg-subtle rounded-card border border-borderDefault space-y-3">
              <span className="font-semibold text-neutral-800 text-[11px] block uppercase tracking-wider">
                Student Profile Information (Atomic Creation)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-neutral-600 mb-1">Student Code</label>
                  <input
                    type="text"
                    value={createForm.student_code}
                    onChange={(e) => setCreateForm({ ...createForm, student_code: e.target.value })}
                    placeholder="e.g. 52200001 (auto if empty)"
                    className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-1.5 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-neutral-600 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={createForm.full_name}
                    onChange={(e) => setCreateForm({ ...createForm, full_name: e.target.value })}
                    placeholder="e.g. Nguyen Van A"
                    className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-1.5 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-neutral-600 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={createForm.phone}
                    onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                    placeholder="e.g. 0901234567"
                    className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-1.5 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-neutral-600 mb-1">Home Address</label>
                  <input
                    type="text"
                    value={createForm.address}
                    onChange={(e) => setCreateForm({ ...createForm, address: e.target.value })}
                    placeholder="e.g. District 7, HCMC"
                    className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-1.5 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-borderDefault">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="brand" size="sm">
              Create User Account
            </Button>
          </div>
        </form>
      </Modal>

      {/* RESET PASSWORD MODAL */}
      <Modal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        title="Reset User Password"
        subtitle={`Admin override for user: ${selectedUser?.username}`}
      >
        <form onSubmit={handleResetPassword} className="space-y-4 text-xs">
          <p className="text-neutral-500">
            Setting a new password will immediately terminate and blacklist all existing sessions and JWT tokens for this user across all devices.
          </p>
          <div>
            <label className="block font-semibold text-neutral-700 mb-1">New Password * (min 8 characters)</label>
            <input
              type="password"
              required
              minLength={8}
              value={resetNewPassword}
              onChange={(e) => setResetNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-surface border border-borderDefault rounded-btn px-3 py-2 text-dark focus:ring-1 focus:ring-brand focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-borderDefault">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsResetModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="brand" size="sm">
              Confirm Reset & Invalidate Sessions
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
