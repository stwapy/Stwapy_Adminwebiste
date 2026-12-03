'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  adminStore,
  FineRecord,
  FineRole,
} from '@/lib/admin-store';
import {
  AlertOctagon,
  ShieldAlert,
  IndianRupee,
  Search,
  Filter,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  UserCheck,
  Building,
  AlertTriangle,
  X,
  FileText,
  UserX,
  Briefcase,
  ShoppingBag,
  User,
  Shield,
  HelpCircle,
  Eye,
  Check,
  Ban,
} from 'lucide-react';
import { useToast } from '@/context/ToastContext';

export default function FineManager() {
  const { success, error, warning, info } = useToast();

  const [fines, setFines] = useState<FineRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');

  // Modals state
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [inspectFine, setInspectFine] = useState<FineRecord | null>(null);
  const [waiveTarget, setWaiveTarget] = useState<FineRecord | null>(null);
  const [waiveReasonInput, setWaiveReasonInput] = useState('');
  const [escalateTarget, setEscalateTarget] = useState<FineRecord | null>(null);
  const [escalateActionInput, setEscalateActionInput] = useState('');

  // Issue fine form state
  const [fineForm, setFineForm] = useState<{
    targetRole: FineRole;
    targetName: string;
    targetEmail: string;
    targetPhone: string;
    collegeOrBranch: string;
    violationType: string;
    fineAmount: number;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    reason: string;
    actionTaken: string;
    daysToPay: number;
  }>({
    targetRole: 'SELLER',
    targetName: '',
    targetEmail: '',
    targetPhone: '',
    collegeOrBranch: 'KIIT Bhubaneswar',
    violationType: 'Sharing off-platform phone number / Instagram ID in item description',
    fineAmount: 100,
    severity: 'MEDIUM',
    reason: '',
    actionTaken: 'Selling privileges temporarily frozen until penalty clearance.',
    daysToPay: 7,
  });

  const loadFines = () => {
    setFines(adminStore.getFines());
  };

  useEffect(() => {
    loadFines();
  }, []);

  // Quick preset violation types per role
  const violationPresets: Record<FineRole, string[]> = {
    SELLER: [
      'Sharing off-platform phone number / Instagram ID in description or chat',
      'Handover No-Show at designated campus safe meeting spot',
      'Condition Misrepresentation (Claimed Like New, found heavily damaged)',
      'Refusing physical handover after student payment agreement',
    ],
    BUYER: [
      'Unreasonable campus meeting ghosting without prior notification',
      'Hostile aggressive bargaining and verbal harassment during campus exchange',
      'Malicious dispute claim after receiving correct second-hand item',
    ],
    USER: [
      'Posting vulgar, offensive language in public campus comments',
      'Creating multiple duplicate accounts to bypass moderation',
      'Sharing unauthorized promo / referral spam across listings',
    ],
    EMPLOYEE: [
      'Student KYC verification SLA delay exceeding 3 hours without justification',
      'Unauthorized listing approval without verifying standard safety criteria',
      'Mishandling student KYC sensitive card document data',
    ],
  };

  // Switch role in issue modal and auto-suggest violation & action
  const handleRoleChangeInForm = (role: FineRole) => {
    const presets = violationPresets[role];
    const defaultAction =
      role === 'EMPLOYEE'
        ? 'Deduct penalty from monthly performance allowance & warning strike 1.'
        : role === 'SELLER'
        ? 'Selling privileges suspended until fine payment is confirmed.'
        : role === 'BUYER'
        ? 'Account buying and offer privileges temporarily placed on hold.'
        : 'Account features placed in restricted read-only mode.';

    setFineForm((prev) => ({
      ...prev,
      targetRole: role,
      violationType: presets[0] || 'Platform guideline non-compliance',
      actionTaken: defaultAction,
      collegeOrBranch: role === 'EMPLOYEE' ? 'Central Moderation Desk - Bhubaneswar' : 'KIIT Bhubaneswar',
    }));
  };

  // Filtered fines
  const filteredFines = useMemo(() => {
    return fines.filter((fine) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        fine.fineNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fine.targetName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fine.targetEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fine.collegeOrBranch.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fine.violationType.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRole = selectedRole === 'ALL' || fine.targetRole === selectedRole;
      const matchesStatus = selectedStatus === 'ALL' || fine.status === selectedStatus;
      const matchesSeverity = selectedSeverity === 'ALL' || fine.severity === selectedSeverity;

      return matchesSearch && matchesRole && matchesStatus && matchesSeverity;
    });
  }, [fines, searchQuery, selectedRole, selectedStatus, selectedSeverity]);

  // Aggregate statistics
  const stats = useMemo(() => {
    const totalCount = fines.length;
    const totalLevied = fines.reduce((sum, f) => sum + f.fineAmount, 0);
    const totalCollected = fines
      .filter((f) => f.status === 'PAID')
      .reduce((sum, f) => sum + f.fineAmount, 0);
    const totalPending = fines
      .filter((f) => f.status === 'PENDING' || f.status === 'OVERDUE')
      .reduce((sum, f) => sum + f.fineAmount, 0);

    const sellersCount = fines.filter((f) => f.targetRole === 'SELLER').length;
    const buyersCount = fines.filter((f) => f.targetRole === 'BUYER').length;
    const usersCount = fines.filter((f) => f.targetRole === 'USER').length;
    const employeesCount = fines.filter((f) => f.targetRole === 'EMPLOYEE').length;

    const complianceRate =
      totalCount > 0 ? Math.round((totalCollected / (totalLevied || 1)) * 100) : 100;

    return {
      totalCount,
      totalLevied,
      totalCollected,
      totalPending,
      complianceRate,
      sellersCount,
      buyersCount,
      usersCount,
      employeesCount,
    };
  }, [fines]);

  // Form submission: Issue Fine
  const handleSubmitIssueFine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fineForm.targetName || !fineForm.targetEmail || fineForm.fineAmount <= 0) {
      error('Please fill in student/employee details and a valid fine amount.');
      return;
    }

    adminStore.issueFine({
      targetRole: fineForm.targetRole,
      targetName: fineForm.targetName,
      targetEmail: fineForm.targetEmail,
      targetPhone: fineForm.targetPhone,
      collegeOrBranch: fineForm.collegeOrBranch,
      violationType: fineForm.violationType,
      fineAmount: Number(fineForm.fineAmount),
      severity: fineForm.severity,
      reason: fineForm.reason || fineForm.violationType,
      actionTaken: fineForm.actionTaken,
      daysToPay: Number(fineForm.daysToPay),
    });

    success(
      `Disciplinary fine of ₹${fineForm.fineAmount} successfully issued to ${fineForm.targetName} (${fineForm.targetRole}).`
    );
    setShowIssueModal(false);
    loadFines();

    // Reset
    setFineForm({
      targetRole: 'SELLER',
      targetName: '',
      targetEmail: '',
      targetPhone: '',
      collegeOrBranch: 'KIIT Bhubaneswar',
      violationType: violationPresets.SELLER[0],
      fineAmount: 100,
      severity: 'MEDIUM',
      reason: '',
      actionTaken: 'Selling privileges temporarily frozen until penalty clearance.',
      daysToPay: 7,
    });
  };

  // Action: Mark Paid
  const handleMarkPaid = (fine: FineRecord) => {
    if (confirm(`Confirm receipt of fine payment ₹${fine.fineAmount} for ${fine.targetName}?`)) {
      adminStore.markFineAsPaid(fine.id);
      success(`Fine ${fine.fineNumber} marked as PAID. Restrictions lifted.`);
      loadFines();
    }
  };

  // Action: Waive Fine
  const handleConfirmWaive = () => {
    if (!waiveTarget) return;
    if (!waiveReasonInput.trim()) {
      error('Please provide a justification for waiving this disciplinary fine.');
      return;
    }
    adminStore.waiveFine(waiveTarget.id, waiveReasonInput.trim());
    info(`Fine ${waiveTarget.fineNumber} waived.`);
    setWaiveTarget(null);
    setWaiveReasonInput('');
    loadFines();
  };

  // Action: Escalate
  const handleConfirmEscalate = () => {
    if (!escalateTarget) return;
    if (!escalateActionInput.trim()) {
      error('Please specify the escalation action.');
      return;
    }
    adminStore.escalateFine(escalateTarget.id, escalateActionInput.trim());
    warning(`Fine ${escalateTarget.fineNumber} escalated to OVERDUE.`);
    setEscalateTarget(null);
    setEscalateActionInput('');
    loadFines();
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* 1. Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-950 via-[#7F1D1D] to-[#991B1B] p-8 text-white shadow-xl shadow-red-950/20">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 -mb-12 w-60 h-60 rounded-full bg-amber-500/20 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/30 border border-red-400/30 text-red-200 text-xs font-bold tracking-wide">
              <AlertOctagon className="w-3.5 h-3.5" />
              <span>DISCIPLINARY & BYLAW GOVERNANCE</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Platform Fine Management
            </h1>
            <p className="text-red-100 text-sm leading-relaxed">
              Enforce student trust, marketplace ethics, and operational SLA adherence. Levying, waiving, and collecting disciplinary fines across all 4 stakeholders: <strong>Users, Sellers, Buyers, and Employees</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                info('Audited CSV log generated for finance reconciliation.');
              }}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer backdrop-blur-md shadow-sm"
            >
              <FileText className="w-4 h-4 text-red-200" />
              <span>Audit Report</span>
            </button>
            <button
              onClick={() => setShowIssueModal(true)}
              className="px-5 py-2.5 rounded-xl bg-white text-red-900 hover:bg-red-50 font-black text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-black/20"
            >
              <Plus className="w-4 h-4" />
              <span>Issue Disciplinary Fine</span>
            </button>
          </div>
        </div>

        {/* Live Metrics Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-white/10">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
            <p className="text-red-200 text-xs font-medium">Total Fines Levied</p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-2xl font-black">₹{stats.totalLevied.toLocaleString()}</p>
              <span className="text-[11px] text-red-200 font-bold">({stats.totalCount} citations)</span>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
            <p className="text-red-200 text-xs font-medium">Recovered & Paid</p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-2xl font-black text-emerald-300">₹{stats.totalCollected.toLocaleString()}</p>
              <span className="text-[11px] text-emerald-200 font-bold">collected</span>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
            <p className="text-red-200 text-xs font-medium">Outstanding / Overdue</p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-2xl font-black text-amber-300">₹{stats.totalPending.toLocaleString()}</p>
              <span className="text-[11px] text-amber-200 font-bold">pending</span>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
            <p className="text-red-200 text-xs font-medium">Bylaw Compliance Rate</p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-2xl font-black text-white">{stats.complianceRate}%</p>
              <span className="text-[11px] text-red-200 font-bold">recovery</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Stakeholder Role Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200">
        <button
          onClick={() => setSelectedRole('ALL')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            selectedRole === 'ALL'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Shield className="w-4 h-4 text-slate-500" />
          <span>All Stakeholders</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-200 text-slate-700">
            {stats.totalCount}
          </span>
        </button>

        <button
          onClick={() => setSelectedRole('SELLER')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            selectedRole === 'SELLER'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShoppingBag className="w-4 h-4 text-purple-600" />
          <span>Sellers</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-purple-100 text-purple-800">
            {stats.sellersCount}
          </span>
        </button>

        <button
          onClick={() => setSelectedRole('BUYER')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            selectedRole === 'BUYER'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <User className="w-4 h-4 text-blue-600" />
          <span>Buyers</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-blue-100 text-blue-800">
            {stats.buyersCount}
          </span>
        </button>

        <button
          onClick={() => setSelectedRole('USER')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            selectedRole === 'USER'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <UserX className="w-4 h-4 text-amber-600" />
          <span>General Users</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-800">
            {stats.usersCount}
          </span>
        </button>

        <button
          onClick={() => setSelectedRole('EMPLOYEE')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            selectedRole === 'EMPLOYEE'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Briefcase className="w-4 h-4 text-emerald-600" />
          <span>Employees & Staff</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800">
            {stats.employeesCount}
          </span>
        </button>
      </div>

      {/* 3. Disciplinary Records Table & Controls */}
      <div className="rounded-3xl border border-[#E5E7EB] bg-white shadow-sm overflow-hidden">
        {/* Table Header & Search Filter Bar */}
        <div className="p-6 border-b border-[#E5E7EB] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-[#222222] tracking-tight">
                Disciplinary Citations & Fine Registry
              </h2>
              <p className="text-xs text-[#6B7280]">
                Inspect offenses, verify payment transactions, waive minor infringements, or escalate overdue penalties.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-red-50 text-red-700 font-black text-xs border border-red-200">
                {filteredFines.length} Records Found
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2">
            <div className="sm:col-span-6 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
              <input
                type="text"
                placeholder="Search citation #, target name, email, campus, or violation..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D1D5DB] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent"
              />
            </div>

            <div className="sm:col-span-3">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#D1D5DB] text-xs font-medium text-[#374151] focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="ALL">All Payment Statuses</option>
                <option value="PENDING">Pending Payment</option>
                <option value="PAID">Paid / Cleared</option>
                <option value="OVERDUE">Overdue / Escalated</option>
                <option value="WAIVED">Waived by Admin</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#D1D5DB] text-xs font-medium text-[#374151] focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="ALL">All Severities</option>
                <option value="LOW">Low (₹50)</option>
                <option value="MEDIUM">Medium (₹100 - ₹250)</option>
                <option value="HIGH">High (₹500)</option>
                <option value="CRITICAL">Critical (₹1,000+)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[11px] font-black uppercase tracking-wider text-[#6B7280]">
                <th className="py-3.5 px-6">Citation & Target</th>
                <th className="py-3.5 px-6">Role</th>
                <th className="py-3.5 px-6">Violation & Incident</th>
                <th className="py-3.5 px-6 text-center">Fine (₹) & Severity</th>
                <th className="py-3.5 px-6">Status & Timeline</th>
                <th className="py-3.5 px-6 text-right">Administrative Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6] text-xs">
              {filteredFines.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#6B7280]">
                    No disciplinary citations match the current filter selection.
                  </td>
                </tr>
              ) : (
                filteredFines.map((fine) => {
                  const isPaid = fine.status === 'PAID';
                  const isWaived = fine.status === 'WAIVED';
                  const isOverdue = fine.status === 'OVERDUE';
                  const isPending = fine.status === 'PENDING';

                  return (
                    <tr key={fine.id} className="hover:bg-[#F9FAFB] transition-colors">
                      {/* Citation # & Target Name */}
                      <td className="py-4 px-6">
                        <div className="space-y-0.5">
                          <span className="font-mono text-[11px] font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-md inline-block">
                            {fine.fineNumber}
                          </span>
                          <p className="font-bold text-[#111827] mt-1">{fine.targetName}</p>
                          <p className="text-[11px] text-[#6B7280]">{fine.targetEmail}</p>
                          <p className="text-[10px] text-[#9CA3AF] flex items-center gap-1">
                            <Building className="w-3 h-3" />
                            <span>{fine.collegeOrBranch}</span>
                          </p>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            fine.targetRole === 'SELLER'
                              ? 'bg-purple-100 text-purple-900 border border-purple-200'
                              : fine.targetRole === 'BUYER'
                              ? 'bg-blue-100 text-blue-900 border border-blue-200'
                              : fine.targetRole === 'EMPLOYEE'
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                              : 'bg-amber-100 text-amber-900 border border-amber-200'
                          }`}
                        >
                          {fine.targetRole === 'SELLER' && <ShoppingBag className="w-3 h-3" />}
                          {fine.targetRole === 'BUYER' && <User className="w-3 h-3" />}
                          {fine.targetRole === 'EMPLOYEE' && <Briefcase className="w-3 h-3" />}
                          {fine.targetRole === 'USER' && <UserX className="w-3 h-3" />}
                          {fine.targetRole}
                        </span>
                      </td>

                      {/* Violation & Incident */}
                      <td className="py-4 px-6 max-w-xs">
                        <div className="space-y-1">
                          <p className="font-bold text-[#1F2937] leading-snug line-clamp-2">
                            {fine.violationType}
                          </p>
                          <p className="text-[11px] text-[#6B7280] line-clamp-2">
                            {fine.reason}
                          </p>
                          <p className="text-[10px] text-red-600 font-medium">
                            Enforcement: {fine.actionTaken}
                          </p>
                        </div>
                      </td>

                      {/* Fine Amount & Severity */}
                      <td className="py-4 px-6 text-center">
                        <div className="inline-block bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-center">
                          <div className="flex items-center justify-center font-black text-sm text-[#111827]">
                            <IndianRupee className="w-3.5 h-3.5 text-red-600" />
                            <span>{fine.fineAmount}</span>
                          </div>
                          <span
                            className={`inline-block mt-0.5 px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                              fine.severity === 'CRITICAL'
                                ? 'bg-red-600 text-white'
                                : fine.severity === 'HIGH'
                                ? 'bg-red-100 text-red-800'
                                : fine.severity === 'MEDIUM'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {fine.severity}
                          </span>
                        </div>
                      </td>

                      {/* Status & Timeline */}
                      <td className="py-4 px-6">
                        <div className="space-y-1">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              isPaid
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : isWaived
                                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                : isOverdue
                                ? 'bg-red-100 text-red-800 border border-red-300 animate-pulse'
                                : 'bg-amber-50 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {isPaid && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                            {isWaived && <Check className="w-3 h-3 text-blue-600" />}
                            {isOverdue && <AlertTriangle className="w-3 h-3 text-red-600" />}
                            {isPending && <Clock className="w-3 h-3 text-amber-600" />}
                            {fine.status}
                          </span>
                          <p className="text-[10px] text-[#6B7280]">
                            Issued:{' '}
                            {new Date(fine.issuedAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                            })}
                          </p>
                          {isPaid ? (
                            <p className="text-[10px] text-emerald-600 font-semibold">
                              Paid on:{' '}
                              {fine.paidAt
                                ? new Date(fine.paidAt).toLocaleDateString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                  })
                                : 'Confirmed'}
                            </p>
                          ) : isWaived ? (
                            <p className="text-[10px] text-blue-600 italic">
                              Waived: {fine.waivedReason || 'Admin discretion'}
                            </p>
                          ) : (
                            <p className="text-[10px] text-red-600 font-semibold">
                              Due:{' '}
                              {new Date(fine.dueDate).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                              })}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          <button
                            onClick={() => setInspectFine(fine)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                            title="Inspect complete incident record"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {(isPending || isOverdue) && (
                            <>
                              <button
                                onClick={() => handleMarkPaid(fine)}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-[11px] transition-colors cursor-pointer flex items-center gap-1"
                                title="Mark penalty fine as paid"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Mark Paid</span>
                              </button>
                              <button
                                onClick={() => {
                                  setWaiveTarget(fine);
                                  setWaiveReasonInput('');
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px] transition-colors cursor-pointer"
                                title="Waive this fine"
                              >
                                Waive
                              </button>
                            </>
                          )}

                          {isPending && (
                            <button
                              onClick={() => {
                                setEscalateTarget(fine);
                                setEscalateActionInput(
                                  fine.targetRole === 'EMPLOYEE'
                                    ? 'Deduct from payroll and issue formal HR reprimand'
                                    : 'Account temporarily suspended; OTP exchange blocked.'
                                );
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-bold text-[11px] transition-colors cursor-pointer"
                              title="Escalate overdue penalty"
                            >
                              Escalate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. MODAL: Issue Disciplinary Fine */}
      {showIssueModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative my-8 animate-scaleUp">
            <button
              onClick={() => setShowIssueModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center font-black">
                <AlertOctagon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900">
                  Issue Disciplinary Fine
                </h3>
                <p className="text-xs text-slate-500">
                  Levy a financial penalty and enforce corrective action across campus stakeholders.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitIssueFine} className="space-y-4">
              {/* Stakeholder Role Picker */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Target Stakeholder Role *
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['SELLER', 'BUYER', 'USER', 'EMPLOYEE'] as FineRole[]).map((role) => (
                    <button
                      type="button"
                      key={role}
                      onClick={() => handleRoleChangeInForm(role)}
                      className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                        fineForm.targetRole === role
                          ? 'bg-red-600 text-white border-red-600 shadow-md'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fineForm.targetName}
                    onChange={(e) => setFineForm({ ...fineForm, targetName: e.target.value })}
                    placeholder={
                      fineForm.targetRole === 'EMPLOYEE'
                        ? 'e.g. Ramesh Sahu (Moderator)'
                        : 'e.g. Vikramaditya Swain'
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={fineForm.targetEmail}
                    onChange={(e) => setFineForm({ ...fineForm, targetEmail: e.target.value })}
                    placeholder="student@kiit.ac.in"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Phone Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={fineForm.targetPhone}
                    onChange={(e) => setFineForm({ ...fineForm, targetPhone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Campus / Department *
                  </label>
                  <input
                    type="text"
                    required
                    value={fineForm.collegeOrBranch}
                    onChange={(e) =>
                      setFineForm({ ...fineForm, collegeOrBranch: e.target.value })
                    }
                    placeholder="e.g. KIIT Bhubaneswar / Moderation Unit"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Violation Type Preset Picker */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Violation Preset / Category *
                </label>
                <select
                  value={fineForm.violationType}
                  onChange={(e) => setFineForm({ ...fineForm, violationType: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-600 focus:outline-none"
                >
                  {violationPresets[fineForm.targetRole].map((v, i) => (
                    <option key={i} value={v}>
                      {v}
                    </option>
                  ))}
                  <option value="Custom Guideline Breach">Custom Guideline Breach...</option>
                </select>
              </div>

              {/* Fine Amount & Severity */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Fine Amount (INR ₹) *
                  </label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="number"
                      min="1"
                      required
                      value={fineForm.fineAmount}
                      onChange={(e) =>
                        setFineForm({ ...fineForm, fineAmount: Number(e.target.value) })
                      }
                      className="w-full pl-8 pr-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Severity Level *
                  </label>
                  <select
                    value={fineForm.severity}
                    onChange={(e) =>
                      setFineForm({ ...fineForm, severity: e.target.value as any })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-600 focus:outline-none"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Days to Pay
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={fineForm.daysToPay}
                    onChange={(e) =>
                      setFineForm({ ...fineForm, daysToPay: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Action Taken & Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Enforcement Action Taken *
                </label>
                <input
                  type="text"
                  required
                  value={fineForm.actionTaken}
                  onChange={(e) => setFineForm({ ...fineForm, actionTaken: e.target.value })}
                  placeholder="e.g. Selling privileges suspended until fine payment is confirmed."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Detailed Incident Investigation Notes
                </label>
                <textarea
                  rows={2}
                  value={fineForm.reason}
                  onChange={(e) => setFineForm({ ...fineForm, reason: e.target.value })}
                  placeholder="Document the exact chat log excerpt, listing ID, or timestamp of non-compliance..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowIssueModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md cursor-pointer"
                >
                  Issue & Enforce Fine
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. MODAL: Waive Fine */}
      {waiveTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative animate-scaleUp">
            <button
              onClick={() => setWaiveTarget(null)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-black">
                <Check className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900">
                  Waive Fine Citation
                </h3>
                <p className="text-xs text-slate-500">
                  Citation <strong>{waiveTarget.fineNumber}</strong> for {waiveTarget.targetName}.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Administrative Justification *
                </label>
                <textarea
                  rows={3}
                  required
                  value={waiveReasonInput}
                  onChange={(e) => setWaiveReasonInput(e.target.value)}
                  placeholder="e.g. First-time student offense, student provided written apology, and rectified item listing details."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setWaiveTarget(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmWaive}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md cursor-pointer"
                >
                  Confirm Fine Waiver
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. MODAL: Escalate Overdue Fine */}
      {escalateTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative animate-scaleUp">
            <button
              onClick={() => setEscalateTarget(null)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center font-black">
                <Ban className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900">
                  Escalate Overdue Citation
                </h3>
                <p className="text-xs text-slate-500">
                  Target: <strong>{escalateTarget.targetName}</strong> ({escalateTarget.targetRole}).
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Escalated Penalty Action *
                </label>
                <input
                  type="text"
                  required
                  value={escalateActionInput}
                  onChange={(e) => setEscalateActionInput(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEscalateTarget(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmEscalate}
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md cursor-pointer"
                >
                  Apply Escalation Action
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. MODAL: Inspect Fine Incident */}
      {inspectFine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative animate-scaleUp">
            <button
              onClick={() => setInspectFine(null)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center font-black">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900">
                  Incident Citation Details
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  {inspectFine.fineNumber} • Issued by {inspectFine.issuedBy}
                </p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Target Individual:</span>
                  <strong className="text-slate-900">{inspectFine.targetName} ({inspectFine.targetRole})</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Email / Contact:</span>
                  <span className="text-slate-800">{inspectFine.targetEmail}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Campus / Department:</span>
                  <span className="text-slate-800">{inspectFine.collegeOrBranch}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Penalty Amount:</span>
                  <strong className="text-red-700 font-black">₹{inspectFine.fineAmount}</strong>
                </div>
              </div>

              <div>
                <p className="font-bold text-slate-700 mb-1">Violation Category:</p>
                <p className="p-3 bg-red-50 text-red-900 font-semibold rounded-xl border border-red-200">
                  {inspectFine.violationType}
                </p>
              </div>

              <div>
                <p className="font-bold text-slate-700 mb-1">Disciplinary Reason & Evidence:</p>
                <p className="p-3 bg-slate-50 text-slate-700 rounded-xl border border-slate-200">
                  {inspectFine.reason}
                </p>
              </div>

              <div>
                <p className="font-bold text-slate-700 mb-1">Enforcement Restriction:</p>
                <p className="p-3 bg-amber-50 text-amber-900 font-medium rounded-xl border border-amber-200">
                  {inspectFine.actionTaken}
                </p>
              </div>

              <div className="flex items-center justify-end pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setInspectFine(null)}
                  className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 cursor-pointer"
                >
                  Close Inspection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
