'use client';

import React, { useState, useEffect } from 'react';
import { adminApi, AuditLog } from '@/lib/admin-api';
import { useToast } from '@/context/ToastContext';
import { ShieldAlert, RefreshCw, Filter, Search, Clock, Lock, CheckCircle2 } from 'lucide-react';

export default function SecurityAuditsPage() {
  const { error } = useToast();
  const [audits, setAudits] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  const loadAudits = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getCentralAuditLogs();
      setAudits(data);
    } catch (err: any) {
      error('Failed to load audit logs', err?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAudits();
  }, []);

  const filtered = audits.filter((log) => {
    const q = search.toLowerCase();
    const matchesSearch =
      (log.action && log.action.toLowerCase().includes(q)) ||
      (log.userEmail && log.userEmail.toLowerCase().includes(q)) ||
      (log.resource && log.resource.toLowerCase().includes(q));

    if (!matchesSearch) return false;
    if (actionFilter && log.action !== actionFilter) return false;
    return true;
  });

  const uniqueActions = Array.from(new Set(audits.map((a) => a.action)));

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900/80 border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-purple-400" />
            <h1 className="text-xl sm:text-2xl font-black text-white">
              Security Compliance & Cryptographic Audit Logs
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Immutable tracking of state registrations, role elevations, student verifications, and reverse-proxy events.
          </p>
        </div>

        <button
          onClick={loadAudits}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Stream</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search action, email, resource..."
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500 cursor-pointer"
        >
          <option value="">All Action Events</option>
          {uniqueActions.map((act) => (
            <option key={act} value={act}>
              {act}
            </option>
          ))}
        </select>
      </div>

      {/* Audits Table */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Timestamp (IST)</th>
                <th className="px-6 py-4">Actor</th>
                <th className="px-6 py-4">Security Action</th>
                <th className="px-6 py-4">Resource Scope</th>
                <th className="px-6 py-4">IP Address</th>
                <th className="px-6 py-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-[11px]">
              {filtered.length > 0 ? (
                filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-3.5 text-slate-400">
                      {new Date(log.timestamp).toLocaleString('en-IN', {
                        timeZone: 'Asia/Kolkata',
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                        hour12: true,
                      })}
                    </td>
                    <td className="px-6 py-3.5 font-bold text-white">
                      {log.userEmail || 'System Process'}
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="px-2 py-0.5 rounded bg-purple-950/70 border border-purple-800/50 text-purple-300 font-bold text-[10px]">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-300">{log.resource}</td>
                    <td className="px-6 py-3.5 text-slate-500">{log.ipAddress || '::1 (Local)'}</td>
                    <td className="px-6 py-3.5 text-slate-400 max-w-xs truncate">
                      {log.details ? JSON.stringify(log.details) : '—'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500 font-sans">
                    No security audits matching current criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
