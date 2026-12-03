'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { adminApi, ModerationListing, VerificationRequest, SafetyReport } from '@/lib/admin-api';
import { useToast } from '@/context/ToastContext';
import StatsCard from '@/components/layout/StatsCard';
import { ALL_INDIAN_STATES } from '@/lib/constants';
import {
  Building2,
  ShieldCheck,
  AlertTriangle,
  Layers,
  MapPin,
  PackageCheck,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  FileText,
  Sparkles,
  ArrowRight,
  Shield,
  Activity,
} from 'lucide-react';

export default function StateCommandCenter() {
  const params = useParams();
  const stateCode = (params?.state as string)?.toUpperCase() || 'OD';
  const stateInfo = ALL_INDIAN_STATES.find((s) => s.code === stateCode) || {
    code: stateCode,
    name: stateCode === 'OD' ? 'Odisha' : stateCode,
    districtsCount: 30,
    status: 'ACTIVE',
  };

  const { success, error } = useToast();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [analytics, setAnalytics] = useState<any>(null);
  const [pendingListings, setPendingListings] = useState<ModerationListing[]>([]);
  const [pendingVerifications, setPendingVerifications] = useState<VerificationRequest[]>([]);
  const [reports, setReports] = useState<SafetyReport[]>([]);

  const loadData = async () => {
    try {
      setRefreshing(true);
      const [analyticsData, listingsData, verifsData, reportsData] = await Promise.all([
        adminApi.getStateAnalytics(stateCode).catch(() => null),
        adminApi.getStatePendingListings(stateCode).catch(() => []),
        adminApi.getStatePendingVerifications(stateCode).catch(() => []),
        adminApi.getStateReports(stateCode, 'PENDING').catch(() => []),
      ]);

      setAnalytics(analyticsData);
      setPendingListings(listingsData || []);
      setPendingVerifications(verifsData || []);
      setReports(reportsData || []);
    } catch (err: any) {
      error('Failed to sync state data plane', err?.message || 'Check state backend service.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [stateCode]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 text-xs font-semibold mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>State Data Plane Active • Port 4001</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <span>{stateInfo.name} Command Center</span>
            <span className="text-xs px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono">
              {stateCode}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Campus marketplace moderation, student KYC verification, and district safety oversight for {stateInfo.name}.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={loadData}
            disabled={refreshing}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 text-xs font-semibold transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-400' : ''}`} />
            <span>Refresh State Fleet</span>
          </button>

          <Link
            href="/super-admin"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-purple-950/40 hover:bg-purple-900/40 text-purple-300 border border-purple-800/60 text-xs font-semibold transition-all"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Central Control Plane</span>
          </Link>
        </div>
      </div>

      {/* Primary KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Active Student Listings"
          value={analytics?.listings?.active ?? 0}
          icon={Layers}
          accent="emerald"
          subtitle="Verified campus products"
        />
        <StatsCard
          title="Pending Moderation"
          value={pendingListings.length}
          icon={Clock}
          accent="amber"
          subtitle="Requires admin approval"
        />
        <StatsCard
          title="KYC Verification Desk"
          value={pendingVerifications.length}
          icon={ShieldCheck}
          accent="indigo"
          subtitle="Student college ID cards"
        />
        <StatsCard
          title="Active Safety Reports"
          value={reports.length}
          icon={AlertTriangle}
          accent="rose"
          subtitle="Abuse & campus disputes"
        />
      </div>

      {/* Quick Action Portals */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Listings Moderation Queue Preview */}
        <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Listing Moderation Queue</h3>
                  <p className="text-[11px] text-slate-400">Review new student second-hand posts</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {pendingListings.length}
              </span>
            </div>

            <div className="space-y-2 pt-2">
              {pendingListings.length === 0 ? (
                <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800 text-center text-xs text-slate-400">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto mb-1.5 opacity-80" />
                  Listing queue is clear! All posts are moderated.
                </div>
              ) : (
                pendingListings.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="font-semibold text-white truncate">{item.title}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        ₹{item.price.toLocaleString('en-IN')} • {item.district} ({item.institutionName || 'Campus'})
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-500/20 text-amber-300 shrink-0">
                      Pending
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <Link
            href={`/state-admin/${stateCode.toLowerCase()}/moderation`}
            className="mt-6 flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold transition-colors"
          >
            <span>Open Moderation Desk</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Student ID Verifications Queue Preview */}
        <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Campus KYC Verifications</h3>
                  <p className="text-[11px] text-slate-400">Verify university & college ID cards</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {pendingVerifications.length}
              </span>
            </div>

            <div className="space-y-2 pt-2">
              {pendingVerifications.length === 0 ? (
                <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800 text-center text-xs text-slate-400">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto mb-1.5 opacity-80" />
                  All submitted student IDs have been reviewed.
                </div>
              ) : (
                pendingVerifications.slice(0, 3).map((v) => (
                  <div
                    key={v.id}
                    className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="font-semibold text-white truncate">{v.studentName}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                        {v.institutionName} • Reg: {v.enrollmentNumber}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 shrink-0">
                      Review
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <Link
            href={`/state-admin/${stateCode.toLowerCase()}/verifications`}
            className="mt-6 flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-colors"
          >
            <span>Verify Student IDs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Safety & Reports Desk Preview */}
        <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Campus Safety & Abuse</h3>
                  <p className="text-[11px] text-slate-400">Investigate user disputes and flagged posts</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                {reports.length}
              </span>
            </div>

            <div className="space-y-2 pt-2">
              {reports.length === 0 ? (
                <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800 text-center text-xs text-slate-400">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto mb-1.5 opacity-80" />
                  Zero unresolved safety reports in {stateInfo.name}.
                </div>
              ) : (
                reports.slice(0, 3).map((r) => (
                  <div
                    key={r.id}
                    className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="font-semibold text-rose-300 truncate">{r.reason}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                        By {r.reporterName} • Target: {r.targetType}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-rose-500/20 text-rose-300 shrink-0">
                      Active
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <Link
            href={`/state-admin/${stateCode.toLowerCase()}/reports`}
            className="mt-6 flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold transition-colors"
          >
            <span>Resolve Safety Reports</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* State Infrastructure & Security Isolation Box */}
      <div className="rounded-3xl bg-slate-900/40 border border-slate-800 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-400" />
              <span>State Partitioning & Cryptographic Enclave</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Odisha State Backend operates independently on port 4001 with HMAC SHA-256 signature enforcement (`x-stwapy-signature`).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Isolation: STRICT
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Region: IN-OD
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Districts Covered</span>
            <p className="text-lg font-black text-white">30 Districts</p>
            <p className="text-[11px] text-slate-400">Khordha, Cuttack, Sundargarh, Sambalpur, etc.</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Key Campus Hubs</span>
            <p className="text-lg font-black text-white">7+ Major Universities</p>
            <p className="text-[11px] text-slate-400">KIIT, OUTR, ITER, NIT Rourkela, VSSUT, SCB Medical</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Currency & Rules</span>
            <p className="text-lg font-black text-white">INR (₹) / IST</p>
            <p className="text-[11px] text-slate-400">Strict local campus handoff recommended</p>
          </div>
        </div>
      </div>
    </div>
  );
}
