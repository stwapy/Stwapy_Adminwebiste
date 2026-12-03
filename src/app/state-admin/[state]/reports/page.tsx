'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { adminApi, SafetyReport } from '@/lib/admin-api';
import { useToast } from '@/context/ToastContext';
import {
  AlertTriangle,
  Search,
  CheckCircle2,
  XCircle,
  Eye,
  ShieldAlert,
  Clock,
  RefreshCw,
  FileText,
  User,
  Layers,
  MessageSquare,
} from 'lucide-react';

export default function StateReportsPage() {
  const params = useParams();
  const stateCode = (params?.state as string)?.toUpperCase() || 'OD';
  const { success, error } = useToast();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [reports, setReports] = useState<SafetyReport[]>([]);
  const [filterStatus, setFilterStatus] = useState<'PENDING' | 'RESOLVED' | 'ALL'>('PENDING');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected report for resolution
  const [selectedReport, setSelectedReport] = useState<SafetyReport | null>(null);
  const [resolutionAction, setResolutionAction] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const loadReports = async () => {
    try {
      setRefreshing(true);
      const res = await adminApi.getStateReports(stateCode);
      setReports(res || []);
    } catch (err: any) {
      error('Failed to load safety reports', err?.message || 'Check state backend service.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [stateCode]);

  const handleResolve = async (actionText: string) => {
    if (!selectedReport) return;
    try {
      setActionLoading(true);
      await adminApi.resolveReport(selectedReport.id, actionText, stateCode);
      success('Report Resolved', `Action recorded: "${actionText}"`);

      setReports((prev) =>
        prev.map((r) =>
          r.id === selectedReport.id
            ? { ...r, status: 'RESOLVED', actionTaken: actionText }
            : r
        )
      );

      setSelectedReport(null);
      setResolutionAction('');
    } catch (err: any) {
      error('Failed to resolve report', err?.message);
    } finally {
      setActionLoading(false);
    }
  };

  const filteredReports = reports.filter((r) => {
    if (filterStatus !== 'ALL' && r.status !== filterStatus) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchReason = r.reason.toLowerCase().includes(q);
      const matchReporter = (r.reporterName || '').toLowerCase().includes(q);
      const matchDetails = (r.details || '').toLowerCase().includes(q);
      return matchReason || matchReporter || matchDetails;
    }

    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <AlertTriangle className="w-6 h-6 text-rose-400" />
            <span>Campus Safety & Abuse Desk</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Investigate reported listings, campus scammers, and inappropriate interactions in {stateCode}.
          </p>
        </div>

        <button
          onClick={loadReports}
          disabled={refreshing}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 text-xs font-semibold transition-all self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-rose-400' : ''}`} />
          <span>Refresh Reports</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <button
            onClick={() => setFilterStatus('PENDING')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterStatus === 'PENDING'
                ? 'bg-rose-500 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Pending Action ({reports.filter((r) => r.status === 'PENDING').length})
          </button>
          <button
            onClick={() => setFilterStatus('RESOLVED')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterStatus === 'RESOLVED'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Resolved ({reports.filter((r) => r.status === 'RESOLVED').length})
          </button>
          <button
            onClick={() => setFilterStatus('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterStatus === 'ALL'
                ? 'bg-slate-700 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All Reports ({reports.length})
          </button>
        </div>

        {/* Search */}
        <div className="relative min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by reason, reporter, details..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition-colors"
          />
        </div>
      </div>

      {/* Reports List */}
      {loading ? (
        <div className="py-20 text-center text-xs text-rose-400 font-mono">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
          <span>Synchronizing safety reports stream...</span>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="p-12 rounded-3xl bg-slate-900/40 border border-slate-800 text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
          <h3 className="text-sm font-bold text-white">No safety reports in this filter</h3>
          <p className="text-xs text-slate-400">
            Campus marketplace community in {stateCode} is safe and running normally.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReports.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                      item.status === 'RESOLVED'
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                        : 'bg-rose-950 text-rose-300 border-rose-500/40'
                    }`}
                  >
                    {item.status}
                  </span>

                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-950 text-[11px] text-slate-300 border border-slate-800">
                    {item.targetType === 'LISTING' && <Layers className="w-3 h-3 text-amber-400" />}
                    {item.targetType === 'USER' && <User className="w-3 h-3 text-indigo-400" />}
                    {item.targetType === 'MESSAGE' && <MessageSquare className="w-3 h-3 text-emerald-400" />}
                    <span>Target: {item.targetType}</span>
                  </span>

                  <span className="text-[11px] text-slate-500 font-mono">
                    ID: {item.targetId.substring(0, 10)}...
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-white">{item.reason}</h3>
                  {item.details && (
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.details}</p>
                  )}
                </div>

                <div className="text-[11px] text-slate-500">
                  Reported by: <span className="text-slate-300 font-medium">{item.reporterName}</span> •{' '}
                  {new Date(item.createdAt).toLocaleString('en-IN')}
                </div>

                {item.actionTaken && (
                  <div className="p-2.5 rounded-xl bg-slate-950/80 border border-emerald-800/40 text-xs text-emerald-300">
                    <span className="font-bold text-slate-400 text-[10px] uppercase block">Action Taken:</span>
                    {item.actionTaken}
                  </div>
                )}
              </div>

              {item.status === 'PENDING' && (
                <button
                  onClick={() => setSelectedReport(item)}
                  className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-950/40 transition-colors self-start md:self-center shrink-0 cursor-pointer"
                >
                  Take Action / Resolve
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Resolution Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase font-bold tracking-wider text-rose-400">
                  Dispute Resolution Desk
                </span>
                <h2 className="text-lg font-bold text-white mt-1">Resolve Safety Report</h2>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Reason</span>
              <p className="font-semibold text-white">{selectedReport.reason}</p>
              {selectedReport.details && <p className="text-slate-400 mt-1">{selectedReport.details}</p>}
            </div>

            {/* Quick action buttons */}
            <div className="space-y-2">
              <span className="text-[11px] font-semibold text-slate-400 block">Quick Action Templates:</span>
              <div className="flex flex-wrap gap-2 text-xs">
                <button
                  onClick={() => setResolutionAction('Listing removed due to prohibited campus trade.')}
                  className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300"
                >
                  Remove Listing
                </button>
                <button
                  onClick={() => setResolutionAction('Formal warning issued to student seller.')}
                  className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300"
                >
                  Issue Warning
                </button>
                <button
                  onClick={() => setResolutionAction('Dismissed: Item meets campus safety guidelines.')}
                  className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300"
                >
                  Dismiss as Valid
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 block">Resolution Action Record:</label>
              <textarea
                value={resolutionAction}
                onChange={(e) => setResolutionAction(e.target.value)}
                placeholder="Describe actions taken (e.g. Seller advised, item delisted, refund arranged)..."
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedReport(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>

              <button
                onClick={() => handleResolve(resolutionAction || 'Action confirmed by State Administrator.')}
                disabled={actionLoading}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-950/50 transition-all cursor-pointer"
              >
                Mark Report as Resolved
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
