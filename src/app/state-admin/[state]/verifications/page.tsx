'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { adminApi, VerificationRequest } from '@/lib/admin-api';
import { useToast } from '@/context/ToastContext';
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  XCircle,
  Eye,
  Building2,
  FileText,
  Clock,
  RefreshCw,
  AlertCircle,
  UserCheck,
  ExternalLink,
} from 'lucide-react';

export default function StateVerificationsPage() {
  const params = useParams();
  const stateCode = (params?.state as string)?.toUpperCase() || 'OD';
  const { success, error } = useToast();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [verifications, setVerifications] = useState<VerificationRequest[]>([]);
  const [filterStatus, setFilterStatus] = useState<'PENDING' | 'VERIFIED' | 'REJECTED' | 'ALL'>('PENDING');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected verification for inspection / decision
  const [selectedVerif, setSelectedVerif] = useState<VerificationRequest | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const loadVerifications = async () => {
    try {
      setRefreshing(true);
      const res = await adminApi.getStatePendingVerifications(stateCode);
      setVerifications(res || []);
    } catch (err: any) {
      error('Failed to load KYC verifications', err?.message || 'Check state backend.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadVerifications();
  }, [stateCode]);

  const handleReview = async (status: 'VERIFIED' | 'REJECTED') => {
    if (!selectedVerif) return;
    try {
      setActionLoading(true);
      await adminApi.reviewVerification(selectedVerif.id, status, reviewNotes, stateCode);
      success(
        status === 'VERIFIED' ? 'Student ID Verified' : 'Student ID Rejected',
        `Verification for ${selectedVerif.studentName} updated.`
      );

      setVerifications((prev) =>
        prev.map((v) => (v.id === selectedVerif.id ? { ...v, status } : v))
      );

      setSelectedVerif(null);
      setReviewNotes('');
    } catch (err: any) {
      error('Review action failed', err?.message);
    } finally {
      setActionLoading(false);
    }
  };

  const filteredVerifications = verifications.filter((v) => {
    if (filterStatus !== 'ALL' && v.status !== filterStatus) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = v.studentName.toLowerCase().includes(q);
      const matchEmail = (v.studentEmail || '').toLowerCase().includes(q);
      const matchInst = (v.institutionName || '').toLowerCase().includes(q);
      const matchRoll = (v.enrollmentNumber || '').toLowerCase().includes(q);
      return matchName || matchEmail || matchInst || matchRoll;
    }

    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <span>Campus Student KYC Verification</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Review official college & university ID cards to grant Verified Student status in {stateCode}.
          </p>
        </div>

        <button
          onClick={loadVerifications}
          disabled={refreshing}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 text-xs font-semibold transition-all self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-400' : ''}`} />
          <span>Refresh Desk</span>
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
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Pending Review ({verifications.filter((v) => v.status === 'PENDING').length})
          </button>
          <button
            onClick={() => setFilterStatus('VERIFIED')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterStatus === 'VERIFIED'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Verified ({verifications.filter((v) => v.status === 'VERIFIED').length})
          </button>
          <button
            onClick={() => setFilterStatus('REJECTED')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterStatus === 'REJECTED'
                ? 'bg-rose-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Rejected ({verifications.filter((v) => v.status === 'REJECTED').length})
          </button>
          <button
            onClick={() => setFilterStatus('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterStatus === 'ALL'
                ? 'bg-slate-700 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All Submissions ({verifications.length})
          </button>
        </div>

        {/* Search */}
        <div className="relative min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search student, college, enrollment #..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>
      </div>

      {/* Verification Cards */}
      {loading ? (
        <div className="py-20 text-center text-xs text-emerald-400 font-mono">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
          <span>Synchronizing student verification desk...</span>
        </div>
      ) : filteredVerifications.length === 0 ? (
        <div className="p-12 rounded-3xl bg-slate-900/40 border border-slate-800 text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
          <h3 className="text-sm font-bold text-white">No KYC submissions found</h3>
          <p className="text-xs text-slate-400">
            {filterStatus === 'PENDING'
              ? 'All submitted student identity documents are processed!'
              : 'Try selecting a different filter.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredVerifications.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition-all p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-4">
                {/* ID Card preview thumbnail */}
                <div className="relative h-44 rounded-xl overflow-hidden bg-slate-950 border border-slate-800 group">
                  {item.idCardUrl ? (
                    <img
                      src={item.idCardUrl}
                      alt={`College ID of ${item.studentName}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 text-xs">
                      <FileText className="w-6 h-6 mb-1 opacity-60" />
                      <span>Document file not attached</span>
                    </div>
                  )}

                  <div className="absolute top-2.5 left-2.5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-md border ${
                        item.status === 'VERIFIED'
                          ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                          : item.status === 'REJECTED'
                          ? 'bg-rose-950/80 text-rose-300 border-rose-500/40'
                          : 'bg-amber-950/80 text-amber-300 border-amber-500/40'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>

                {/* Student metadata */}
                <div>
                  <h3 className="text-base font-bold text-white">{item.studentName}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{item.studentEmail}</p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                    <Building2 className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span className="text-slate-300 font-medium truncate">{item.institutionName}</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                    <span className="text-slate-500 text-[11px]">Enrollment / Roll:</span>
                    <span className="font-mono font-bold text-white">{item.enrollmentNumber}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center gap-2">
                <button
                  onClick={() => setSelectedVerif(item)}
                  className="flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-slate-400" />
                  <span>Inspect ID Card</span>
                </button>

                {item.status === 'PENDING' && (
                  <>
                    <button
                      onClick={() => {
                        setSelectedVerif(item);
                        handleReview('VERIFIED');
                      }}
                      className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => setSelectedVerif(item)}
                      className="py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ID Card Inspector Modal */}
      {selectedVerif && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase font-bold tracking-wider text-emerald-400">
                  Campus ID KYC Review
                </span>
                <h2 className="text-xl font-bold text-white mt-1">{selectedVerif.studentName}</h2>
                <p className="text-xs text-slate-400 mt-0.5">{selectedVerif.institutionName}</p>
              </div>
              <button
                onClick={() => setSelectedVerif(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            {/* Document Image Zoom */}
            <div className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 p-2">
              {selectedVerif.idCardUrl ? (
                <img
                  src={selectedVerif.idCardUrl}
                  alt="Student ID Card"
                  className="w-full max-h-72 object-contain rounded-xl mx-auto"
                />
              ) : (
                <div className="h-48 flex items-center justify-center text-slate-500 text-xs">
                  No image file attached
                </div>
              )}
            </div>

            {/* Fields */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Enrollment Number</span>
                <p className="text-sm font-mono font-bold text-white mt-1">{selectedVerif.enrollmentNumber}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Email Address</span>
                <p className="text-xs font-semibold text-white mt-1 truncate">{selectedVerif.studentEmail}</p>
              </div>
            </div>

            {/* Action Box */}
            <div className="space-y-3 pt-4 border-t border-slate-800">
              <label className="text-xs font-bold text-slate-300 block">
                Review Notes / Feedback (Required for rejection):
              </label>
              <input
                type="text"
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="e.g. Valid KIIT student ID verified, or Please re-upload with clear enrollment number."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => setSelectedVerif(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>

                <button
                  onClick={() => handleReview('REJECTED')}
                  disabled={actionLoading}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all cursor-pointer"
                >
                  Reject Verification
                </button>

                <button
                  onClick={() => handleReview('VERIFIED')}
                  disabled={actionLoading}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-950/50 transition-all cursor-pointer"
                >
                  Grant Verified Student Badge
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
