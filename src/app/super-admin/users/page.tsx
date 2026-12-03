'use client';

import React, { useState, useEffect } from 'react';
import { adminApi, AdminUser } from '@/lib/admin-api';
import { useToast } from '@/context/ToastContext';
import {
  Users,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Ban,
  CheckCircle2,
  RefreshCw,
  Edit,
  X,
  UserCheck,
  Save,
} from 'lucide-react';

export default function GlobalUsersPage() {
  const { success, error } = useToast();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Role Edit Modal
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [newRole, setNewRole] = useState<'STUDENT' | 'STATE_ADMIN' | 'SUPER_ADMIN'>('STUDENT');
  const [targetStateCode, setTargetStateCode] = useState('OD');
  const [submitting, setSubmitting] = useState(false);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getCentralUsers(search, roleFilter, statusFilter);
      setUsers(data);
    } catch (err: any) {
      error('Failed to load users', err?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [roleFilter, statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadUsers();
  };

  const openRoleModal = (u: AdminUser) => {
    setSelectedUser(u);
    setNewRole(u.role);
    setTargetStateCode(u.primaryState || 'OD');
  };

  const handleUpdateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      setSubmitting(true);
      await adminApi.updateUserRole(selectedUser.id, newRole, targetStateCode);
      success('User Role Updated', `${selectedUser.fullName} is now assigned as ${newRole}.`);
      setSelectedUser(null);
      loadUsers();
    } catch (err: any) {
      error('Failed to update role', err?.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (targetUser: AdminUser) => {
    const nextStatus = targetUser.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    const confirmMsg =
      nextStatus === 'SUSPENDED'
        ? `Are you sure you want to suspend/ban ${targetUser.fullName}? They will lose platform access.`
        : `Re-activate ${targetUser.fullName}?`;

    if (!confirm(confirmMsg)) return;

    try {
      await adminApi.updateUserStatus(targetUser.id, nextStatus);
      success(
        `User ${nextStatus === 'ACTIVE' ? 'Re-activated' : 'Suspended'}`,
        `${targetUser.fullName} status updated.`
      );
      loadUsers();
    } catch (err: any) {
      error('Failed to change status', err?.message);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900/80 border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-400" />
            <h1 className="text-xl sm:text-2xl font-black text-white">
              Global User Identity & Governance
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Centrally governed student identities, role elevations (State Admin / Super Admin), and account suspension desks.
          </p>
        </div>

        <button
          onClick={loadUsers}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Directory</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student name, email..."
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-500"
          />
        </form>

        <div className="flex items-center gap-2 flex-wrap text-xs">
          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500 text-xs cursor-pointer"
          >
            <option value="">All Roles</option>
            <option value="SUPER_ADMIN">Super Admins</option>
            <option value="STATE_ADMIN">State Admins</option>
            <option value="STUDENT">Students</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500 text-xs cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active Accounts</option>
            <option value="SUSPENDED">Suspended Accounts</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Current Role</th>
                <th className="px-6 py-4">Primary State</th>
                <th className="px-6 py-4">Account Status</th>
                <th className="px-6 py-4">Registered Date</th>
                <th className="px-6 py-4 text-right">Administrative Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {users.map((u) => {
                const isSuper = u.role === 'SUPER_ADMIN';
                const isState = u.role === 'STATE_ADMIN';
                const isSuspended = u.status === 'SUSPENDED';

                return (
                  <tr key={u.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl font-bold flex items-center justify-center text-xs text-white ${
                            isSuper
                              ? 'bg-purple-600'
                              : isState
                              ? 'bg-emerald-600'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {u.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-white text-sm">{u.fullName}</p>
                          <p className="text-[11px] text-slate-400 font-mono">{u.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                          isSuper
                            ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                            : isState
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>

                    <td className="px-6 py-4 font-mono font-bold text-slate-300">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200">
                        {u.primaryState || 'OD'}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      {isSuspended ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                          SUSPENDED
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          ACTIVE
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-slate-400 font-mono text-[11px]">
                      {new Date(u.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>

                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => openRoleModal(u)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-purple-300 hover:text-white font-bold text-[11px] transition-colors cursor-pointer"
                      >
                        Edit Role
                      </button>

                      <button
                        onClick={() => handleToggleStatus(u)}
                        className={`px-3 py-1.5 rounded-lg font-bold text-[11px] transition-colors cursor-pointer ${
                          isSuspended
                            ? 'bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/40 border border-emerald-500/30'
                            : 'bg-rose-950/40 text-rose-400 hover:bg-rose-900/60 border border-rose-800/50'
                        }`}
                      >
                        {isSuspended ? 'Reactivate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role Elevation Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-black text-white">Elevate or Change User Role</h3>
                <p className="text-xs text-slate-400 mt-0.5">{selectedUser.fullName} ({selectedUser.email})</p>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateRole} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Select New Clearance Role
                </label>
                <div className="space-y-2">
                  {[
                    {
                      role: 'STUDENT',
                      title: 'Student (Marketplace User)',
                      desc: 'Can post items, chat, browse, and submit college ID verification.',
                    },
                    {
                      role: 'STATE_ADMIN',
                      title: 'State Admin (Moderator)',
                      desc: 'Assigned to a specific state to moderate listings, approve IDs, and resolve safety flags.',
                    },
                    {
                      role: 'SUPER_ADMIN',
                      title: 'Central Super Admin',
                      desc: 'Full sovereign access to global health, state gateways, user roles, and audit logs.',
                    },
                  ].map((item) => (
                    <label
                      key={item.role}
                      className={`flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition-all ${
                        newRole === item.role
                          ? 'bg-purple-950/40 border-purple-600 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <input
                        type="radio"
                        name="roleOption"
                        checked={newRole === item.role}
                        onChange={() => setNewRole(item.role as any)}
                        className="mt-0.5 text-purple-600 focus:ring-purple-500 bg-slate-900 border-slate-700 cursor-pointer"
                      />
                      <div>
                        <p className="font-bold text-white">{item.title}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{item.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {newRole === 'STATE_ADMIN' && (
                <div>
                  <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Assigned State Jurisdiction
                  </label>
                  <select
                    value={targetStateCode}
                    onChange={(e) => setTargetStateCode(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-purple-500"
                  >
                    <option value="OD">Odisha (OD)</option>
                    <option value="MH">Maharashtra (MH)</option>
                    <option value="KA">Karnataka (KA)</option>
                    <option value="DL">Delhi NCR (DL)</option>
                  </select>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold transition-colors cursor-pointer flex items-center gap-2 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{submitting ? 'Applying...' : 'Apply Role Change'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
