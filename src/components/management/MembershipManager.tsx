'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  adminStore,
  MembershipPlan,
  MembershipMember,
} from '@/lib/admin-store';
import {
  Crown,
  Sparkles,
  CheckCircle2,
  Users,
  Search,
  Filter,
  Plus,
  Edit2,
  X,
  IndianRupee,
  ShieldCheck,
  Award,
  Zap,
  ArrowUpRight,
  Clock,
  AlertCircle,
  Gift,
  RefreshCw,
  Check,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { useToast } from '@/context/ToastContext';

export default function MembershipManager() {
  const { success, error, info } = useToast();

  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [members, setMembers] = useState<MembershipMember[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlanFilter, setSelectedPlanFilter] = useState<string>('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('ALL');

  // Modal states
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  const [showAddPlanModal, setShowAddPlanModal] = useState(false);
  const [showGrantModal, setShowGrantModal] = useState(false);
  const [upgradeTargetMember, setUpgradeTargetMember] = useState<MembershipMember | null>(null);

  // New plan form state
  const [planForm, setPlanForm] = useState({
    name: '',
    slug: '',
    price: 0,
    billingPeriod: 'SEMESTER' as 'SEMESTER' | 'YEAR' | 'MONTH' | 'FREE',
    badgeText: 'Verified Member',
    badgeColor: 'amber',
    description: '',
    isPopular: false,
    benefits: ['Zero Platform Fee on first 5 listings', 'Instant KYC Verification Badge'],
    newBenefitInput: '',
  });

  // Grant form state
  const [grantForm, setGrantForm] = useState({
    userName: '',
    email: '',
    phone: '',
    college: 'KIIT Bhubaneswar',
    planId: 'plan_prime_gold',
  });

  // Selected new plan for upgrade
  const [selectedUpgradePlanId, setSelectedUpgradePlanId] = useState('');

  // Load data
  const loadData = () => {
    setPlans(adminStore.getMembershipPlans());
    setMembers(adminStore.getMembershipMembers());
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered members list
  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        member.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.college.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.phone.includes(searchQuery);

      const matchesPlan =
        selectedPlanFilter === 'ALL' || member.planId === selectedPlanFilter;

      const matchesStatus =
        selectedStatusFilter === 'ALL' || member.status === selectedStatusFilter;

      return matchesSearch && matchesPlan && matchesStatus;
    });
  }, [members, searchQuery, selectedPlanFilter, selectedStatusFilter]);

  // Statistics
  const stats = useMemo(() => {
    const totalActive = members.filter((m) => m.status === 'ACTIVE' || m.status === 'COMPLIMENTARY').length;
    const primeCount = members.filter((m) => m.planId === 'plan_prime_gold').length;
    const proCount = members.filter((m) => m.planId === 'plan_star_seller_pro').length;
    const totalSaved = members.reduce((acc, m) => acc + (m.feesSaved || 0), 0);
    const renewalDueCount = members.filter((m) => m.status === 'RENEWAL_DUE').length;

    // Approximate MRR
    const estRevenue = members.reduce((acc, m) => {
      if (m.status !== 'ACTIVE') return acc;
      const plan = plans.find((p) => p.id === m.planId);
      if (!plan || plan.price === 0) return acc;
      return acc + (plan.billingPeriod === 'YEAR' ? plan.price / 12 : plan.price / 6);
    }, 0);

    return {
      totalActive,
      primeCount,
      proCount,
      totalSaved,
      renewalDueCount,
      estRevenue: Math.round(estRevenue),
    };
  }, [members, plans]);

  // Handle plan save
  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planForm.name || planForm.price < 0) {
      error('Please provide a valid plan name and price.');
      return;
    }

    if (editingPlan) {
      adminStore.updateMembershipPlan(editingPlan.id, {
        name: planForm.name,
        slug: planForm.slug || planForm.name.toLowerCase().replace(/\s+/g, '-'),
        price: Number(planForm.price),
        billingPeriod: planForm.billingPeriod,
        badgeText: planForm.badgeText,
        badgeColor: planForm.badgeColor,
        description: planForm.description,
        isPopular: planForm.isPopular,
        benefits: planForm.benefits,
      });
      success(`Plan "${planForm.name}" updated successfully.`);
      setEditingPlan(null);
    } else {
      adminStore.createMembershipPlan({
        name: planForm.name,
        slug: planForm.slug || planForm.name.toLowerCase().replace(/\s+/g, '-'),
        price: Number(planForm.price),
        billingPeriod: planForm.billingPeriod,
        badgeText: planForm.badgeText,
        badgeColor: planForm.badgeColor,
        description: planForm.description,
        isPopular: planForm.isPopular,
        benefits: planForm.benefits,
        status: 'ACTIVE',
      });
      success(`New plan "${planForm.name}" created successfully.`);
      setShowAddPlanModal(false);
    }
    loadData();
  };

  const openEditPlan = (plan: MembershipPlan) => {
    setEditingPlan(plan);
    setPlanForm({
      name: plan.name,
      slug: plan.slug,
      price: plan.price,
      billingPeriod: plan.billingPeriod,
      badgeText: plan.badgeText,
      badgeColor: plan.badgeColor,
      description: plan.description,
      isPopular: !!plan.isPopular,
      benefits: [...plan.benefits],
      newBenefitInput: '',
    });
  };

  const openCreatePlan = () => {
    setEditingPlan(null);
    setPlanForm({
      name: '',
      slug: '',
      price: 99,
      billingPeriod: 'SEMESTER',
      badgeText: 'Campus Gold',
      badgeColor: 'amber',
      description: 'Exclusive perks for frequent campus student traders.',
      isPopular: false,
      benefits: [
        'Zero platform fees on first 10 monthly sales',
        'Gold Verified Member badge on listings',
        'Express 15-minute Student KYC verification',
        'Top placement in campus search results',
      ],
      newBenefitInput: '',
    });
    setShowAddPlanModal(true);
  };

  const addBenefitToForm = () => {
    if (!planForm.newBenefitInput.trim()) return;
    setPlanForm((prev) => ({
      ...prev,
      benefits: [...prev.benefits, prev.newBenefitInput.trim()],
      newBenefitInput: '',
    }));
  };

  const removeBenefitFromForm = (index: number) => {
    setPlanForm((prev) => ({
      ...prev,
      benefits: prev.benefits.filter((_, i) => i !== index),
    }));
  };

  // Handle Grant Complimentary
  const handleGrantComplimentary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!grantForm.userName || !grantForm.email) {
      error('Please enter student name and email.');
      return;
    }
    adminStore.grantComplimentaryMembership(grantForm);
    success(`Granted complimentary access to ${grantForm.userName}!`);
    setShowGrantModal(false);
    setGrantForm({
      userName: '',
      email: '',
      phone: '',
      college: 'KIIT Bhubaneswar',
      planId: 'plan_prime_gold',
    });
    loadData();
  };

  // Handle Upgrade Plan
  const handleUpgradeMember = () => {
    if (!upgradeTargetMember || !selectedUpgradePlanId) return;
    adminStore.upgradeMemberPlan(upgradeTargetMember.id, selectedUpgradePlanId);
    success(`Updated plan for ${upgradeTargetMember.userName}!`);
    setUpgradeTargetMember(null);
    loadData();
  };

  // Handle Cancel/Revoke
  const handleCancelMember = (member: MembershipMember) => {
    if (confirm(`Are you sure you want to expire/revoke membership for ${member.userName}?`)) {
      adminStore.cancelMembership(member.id);
      info(`Revoked membership for ${member.userName}.`);
      loadData();
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* 1. Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#2B1055] via-[#5423A5] to-[#7534D4] p-8 text-white shadow-xl shadow-purple-950/20">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 -mb-12 w-60 h-60 rounded-full bg-amber-400/20 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-300 text-xs font-bold tracking-wide">
              <Crown className="w-3.5 h-3.5" />
              <span>STUDENT MEMBERSHIP & PRIVILEGES ENGINE</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Campus Membership & Benefits Management
            </h1>
            <p className="text-white/80 text-sm leading-relaxed">
              Create and manage premium subscription tiers, configure student privileges (zero platform fees, gold trust badges, express KYC), and manage active student member subscriptions across university campuses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowGrantModal(true)}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer backdrop-blur-md shadow-sm"
            >
              <Gift className="w-4 h-4 text-amber-300" />
              <span>Grant Ambassador Access</span>
            </button>
            <button
              onClick={openCreatePlan}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-amber-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Plan Tier</span>
            </button>
          </div>
        </div>

        {/* Live Metrics Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-white/10">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
            <p className="text-white/70 text-xs font-medium">Active Campus Subscribers</p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-2xl font-black">{stats.totalActive}</p>
              <span className="text-[11px] text-emerald-300 font-bold">verified</span>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
            <p className="text-white/70 text-xs font-medium">Stwapy Campus Prime Gold</p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-2xl font-black text-amber-300">{stats.primeCount}</p>
              <span className="text-[11px] text-white/70">students</span>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
            <p className="text-white/70 text-xs font-medium">Student Platform Fees Saved</p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-2xl font-black text-emerald-300">₹{stats.totalSaved.toLocaleString()}</p>
              <span className="text-[11px] text-white/70">total</span>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
            <p className="text-white/70 text-xs font-medium">Est. Monthly Subscription Run-Rate</p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-2xl font-black text-white">₹{stats.estRevenue.toLocaleString()}</p>
              <span className="text-[11px] text-purple-200 font-bold">/month</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Membership Plans & Benefits Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-[#222222] tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#5423A5]" />
              <span>Configured Membership Tiers & Privileges</span>
            </h2>
            <p className="text-xs text-[#6B7280]">
              These plans define the badges, listing boosts, and fee waivers unlocked on Stwapy.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const isGold = plan.id === 'plan_prime_gold';
            const isPro = plan.id === 'plan_star_seller_pro';

            return (
              <div
                key={plan.id}
                className={`relative rounded-3xl border bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-xl flex flex-col justify-between ${
                  plan.isPopular
                    ? 'border-amber-400 ring-2 ring-amber-400/30'
                    : 'border-[#E5E7EB]'
                }`}
              >
                {plan.isPopular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-md">
                    Most Popular with Students
                  </div>
                )}

                <div className="space-y-4">
                  {/* Tier Title & Badge Preview */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black tracking-wide ${
                          isGold
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : isPro
                            ? 'bg-purple-100 text-[#5423A5] border border-purple-300'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        <Crown className="w-3 h-3" />
                        {plan.badgeText}
                      </span>
                      <h3 className="text-xl font-black text-[#222222] mt-2">
                        {plan.name}
                      </h3>
                      <p className="text-xs text-[#6B7280] mt-1 leading-snug">
                        {plan.description}
                      </p>
                    </div>

                    <button
                      onClick={() => openEditPlan(plan)}
                      className="p-2 rounded-xl text-[#6B7280] hover:text-[#5423A5] hover:bg-purple-50 transition-all cursor-pointer"
                      title="Edit Plan & Benefits"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Pricing Display */}
                  <div className="py-3 border-y border-[#F3F4F6] flex items-baseline gap-1.5">
                    {plan.price === 0 ? (
                      <span className="text-3xl font-black text-[#222222]">FREE</span>
                    ) : (
                      <>
                        <span className="text-3xl font-black text-[#222222]">
                          ₹{plan.price}
                        </span>
                        <span className="text-xs text-[#6B7280] font-semibold">
                          / {plan.billingPeriod.toLowerCase()}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Benefits Checklist */}
                  <div className="space-y-2.5">
                    <p className="text-xs font-bold text-[#374151] uppercase tracking-wider">
                      Included Privileges & Benefits:
                    </p>
                    <ul className="space-y-2 text-xs">
                      {plan.benefits.map((benefit, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-[#4B5563]">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="leading-tight">{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Footer of Card */}
                <div className="mt-6 pt-4 border-t border-[#F3F4F6] flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                    <Users className="w-3.5 h-3.5" />
                    <span>
                      <strong className="text-[#222222]">{plan.activeMembersCount}</strong> active
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedPlanFilter(plan.id);
                      info(`Filtered active student list for ${plan.name}`);
                    }}
                    className="text-xs font-bold text-[#5423A5] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>View Members</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Active Members Directory */}
      <div className="rounded-3xl border border-[#E5E7EB] bg-white shadow-sm overflow-hidden">
        {/* Table Header & Controls */}
        <div className="p-6 border-b border-[#E5E7EB] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-[#222222] tracking-tight">
                Active Student Members & Subscribers
              </h2>
              <p className="text-xs text-[#6B7280]">
                Manage membership status, extend validity, upgrade tiers, or grant campus ambassador perks.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-purple-50 text-[#5423A5] font-black text-xs border border-purple-200">
                {filteredMembers.length} Members Listed
              </span>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2">
            <div className="sm:col-span-5 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
              <input
                type="text"
                placeholder="Search by student name, college, email, or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D1D5DB] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#5423A5] focus:border-transparent"
              />
            </div>

            <div className="sm:col-span-4">
              <select
                value={selectedPlanFilter}
                onChange={(e) => setSelectedPlanFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#D1D5DB] text-xs font-medium text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#5423A5]"
              >
                <option value="ALL">All Membership Plans</option>
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.price === 0 ? 'Free' : `₹${p.price}`})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <select
                value={selectedStatusFilter}
                onChange={(e) => setSelectedStatusFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#D1D5DB] text-xs font-medium text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#5423A5]"
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="COMPLIMENTARY">Complimentary (Ambassador)</option>
                <option value="RENEWAL_DUE">Renewal Due</option>
                <option value="EXPIRED">Expired</option>
              </select>
            </div>
          </div>
        </div>

        {/* Members Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[11px] font-black uppercase tracking-wider text-[#6B7280]">
                <th className="py-3.5 px-6">Student Details</th>
                <th className="py-3.5 px-6">Campus / College</th>
                <th className="py-3.5 px-6">Active Plan Tier</th>
                <th className="py-3.5 px-6">Status & Validity</th>
                <th className="py-3.5 px-6 text-center">Value Unlocked</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6] text-xs">
              {filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#6B7280]">
                    No student members match the selected criteria.
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => {
                  const isExpiring = member.status === 'RENEWAL_DUE';
                  const isComplimentary = member.status === 'COMPLIMENTARY';
                  const isExpired = member.status === 'EXPIRED';

                  return (
                    <tr key={member.id} className="hover:bg-[#F9FAFB] transition-colors">
                      {/* Name & Contact */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#5423A5] to-purple-400 text-white font-bold text-xs flex items-center justify-center uppercase shadow-sm">
                            {member.userName.slice(0, 2)}
                          </div>
                          <div>
                            <p className="font-bold text-[#111827]">{member.userName}</p>
                            <p className="text-[11px] text-[#6B7280]">{member.email}</p>
                            <p className="text-[10px] text-[#9CA3AF]">{member.phone}</p>
                          </div>
                        </div>
                      </td>

                      {/* College */}
                      <td className="py-4 px-6 text-[#374151] font-medium">
                        {member.college}
                      </td>

                      {/* Plan */}
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            member.planId === 'plan_prime_gold'
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : member.planId === 'plan_star_seller_pro'
                              ? 'bg-purple-100 text-[#5423A5] border border-purple-300'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}
                        >
                          <Crown className="w-3 h-3" />
                          {member.planName}
                        </span>
                      </td>

                      {/* Status & Expiry */}
                      <td className="py-4 px-6">
                        <div className="space-y-1">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              member.status === 'ACTIVE'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : isComplimentary
                                ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                : isExpiring
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                member.status === 'ACTIVE' || isComplimentary
                                  ? 'bg-emerald-500'
                                  : isExpiring
                                  ? 'bg-amber-500'
                                  : 'bg-red-500'
                              }`}
                            />
                            {member.status}
                          </span>
                          <p className="text-[11px] text-[#6B7280]">
                            Valid until:{' '}
                            <strong className="text-[#374151]">
                              {new Date(member.expiryDate).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </strong>
                          </p>
                        </div>
                      </td>

                      {/* Value Unlocked */}
                      <td className="py-4 px-6 text-center">
                        <div className="inline-block bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-center">
                          <p className="text-xs font-black text-emerald-700">
                            ₹{member.feesSaved} saved
                          </p>
                          <p className="text-[10px] text-[#6B7280]">
                            {member.adsPosted} listings posted
                          </p>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setUpgradeTargetMember(member);
                              setSelectedUpgradePlanId(member.planId);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-[#5423A5] font-bold text-[11px] transition-colors cursor-pointer"
                            title="Upgrade or switch membership plan tier"
                          >
                            Change Plan
                          </button>
                          {member.status !== 'EXPIRED' && (
                            <button
                              onClick={() => handleCancelMember(member)}
                              className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-bold text-[11px] transition-colors cursor-pointer"
                              title="Revoke active privileges"
                            >
                              Revoke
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

      {/* 4. MODAL: Create / Edit Membership Plan */}
      {(showAddPlanModal || editingPlan) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative my-8 animate-scaleUp">
            <button
              onClick={() => {
                setShowAddPlanModal(false);
                setEditingPlan(null);
              }}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 text-[#5423A5] flex items-center justify-center font-black">
                <Crown className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900">
                  {editingPlan ? 'Edit Membership Plan' : 'Create New Membership Tier'}
                </h3>
                <p className="text-xs text-slate-500">
                  Configure student subscription fees, badges, and platform privileges.
                </p>
              </div>
            </div>

            <form onSubmit={handleSavePlan} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Plan Display Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={planForm.name}
                    onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                    placeholder="e.g. Stwapy Prime Gold"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#5423A5] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Badge Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={planForm.badgeText}
                    onChange={(e) => setPlanForm({ ...planForm, badgeText: e.target.value })}
                    placeholder="e.g. Gold Member"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#5423A5] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Subscription Fee (INR ₹) *
                  </label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="number"
                      min="0"
                      required
                      value={planForm.price}
                      onChange={(e) => setPlanForm({ ...planForm, price: Number(e.target.value) })}
                      className="w-full pl-8 pr-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#5423A5] focus:outline-none"
                    />
                  </div>
                  <span className="text-[10px] text-slate-500">Set 0 for free student tier</span>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Billing Period *
                  </label>
                  <select
                    value={planForm.billingPeriod}
                    onChange={(e) =>
                      setPlanForm({
                        ...planForm,
                        billingPeriod: e.target.value as any,
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#5423A5] focus:outline-none"
                  >
                    <option value="SEMESTER">Semester (6 Months)</option>
                    <option value="YEAR">Annual (1 Year)</option>
                    <option value="MONTH">Monthly</option>
                    <option value="FREE">Lifetime Free</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tagline / Description
                </label>
                <input
                  type="text"
                  value={planForm.description}
                  onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
                  placeholder="Short tagline explaining this membership..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#5423A5] focus:outline-none"
                />
              </div>

              {/* Benefits Editor */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Privileges & Benefits Checklist
                </label>
                <div className="space-y-2 mb-2 max-h-36 overflow-y-auto">
                  {planForm.benefits.map((b, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800"
                    >
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{b}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeBenefitFromForm(i)}
                        className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={planForm.newBenefitInput}
                    onChange={(e) =>
                      setPlanForm({ ...planForm, newBenefitInput: e.target.value })
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addBenefitToForm();
                      }
                    }}
                    placeholder="Add a new privilege (e.g. Free campus delivery token)..."
                    className="flex-1 px-3 py-1.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#5423A5] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addBenefitToForm}
                    className="px-3 py-1.5 rounded-xl bg-purple-50 text-[#5423A5] border border-purple-200 font-bold text-xs hover:bg-purple-100 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isPopular"
                  checked={planForm.isPopular}
                  onChange={(e) => setPlanForm({ ...planForm, isPopular: e.target.checked })}
                  className="rounded text-[#5423A5] focus:ring-[#5423A5] cursor-pointer"
                />
                <label htmlFor="isPopular" className="text-xs font-semibold text-slate-700 cursor-pointer">
                  Feature as &quot;Most Popular&quot; tier on campus website
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddPlanModal(false);
                    setEditingPlan(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5423A5] hover:bg-[#431987] text-white text-xs font-bold shadow-md cursor-pointer"
                >
                  {editingPlan ? 'Save Changes' : 'Launch Membership Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. MODAL: Grant Complimentary Access */}
      {showGrantModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative animate-scaleUp">
            <button
              onClick={() => setShowGrantModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-black">
                <Gift className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900">
                  Grant Ambassador Membership
                </h3>
                <p className="text-xs text-slate-500">
                  Assign complimentary membership access to student representatives and campus ambassadors.
                </p>
              </div>
            </div>

            <form onSubmit={handleGrantComplimentary} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Student Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={grantForm.userName}
                  onChange={(e) => setGrantForm({ ...grantForm, userName: e.target.value })}
                  placeholder="e.g. Shruti Patnaik"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#5423A5] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Student College Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={grantForm.email}
                    onChange={(e) => setGrantForm({ ...grantForm, email: e.target.value })}
                    placeholder="student@kiit.ac.in"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#5423A5] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={grantForm.phone}
                    onChange={(e) => setGrantForm({ ...grantForm, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#5423A5] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  University / College *
                </label>
                <input
                  type="text"
                  required
                  value={grantForm.college}
                  onChange={(e) => setGrantForm({ ...grantForm, college: e.target.value })}
                  placeholder="e.g. KIIT Bhubaneswar"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#5423A5] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Membership Tier to Grant *
                </label>
                <select
                  value={grantForm.planId}
                  onChange={(e) => setGrantForm({ ...grantForm, planId: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#5423A5] focus:outline-none"
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.badgeText})
                    </option>
                  ))}
                </select>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Complimentary access will be valid for 6 months (1 semester) with all privileges unlocked.
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowGrantModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-xs shadow-md cursor-pointer"
                >
                  Grant 6 Months Free Access
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. MODAL: Upgrade Member Plan */}
      {upgradeTargetMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative animate-scaleUp">
            <button
              onClick={() => setUpgradeTargetMember(null)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 text-[#5423A5] flex items-center justify-center font-black">
                <Crown className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900">
                  Switch Membership Plan
                </h3>
                <p className="text-xs text-slate-500">
                  Assign a new tier for <strong>{upgradeTargetMember.userName}</strong>.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Select New Membership Tier
                </label>
                <div className="space-y-2">
                  {plans.map((p) => {
                    const isSelected = selectedUpgradePlanId === p.id;
                    return (
                      <div
                        key={p.id}
                        onClick={() => setSelectedUpgradePlanId(p.id)}
                        className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                          isSelected
                            ? 'border-[#5423A5] bg-purple-50/50 ring-2 ring-purple-300'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <p className="font-bold text-xs text-slate-900">{p.name}</p>
                          <p className="text-[10px] text-slate-500">
                            {p.price === 0 ? 'Free' : `₹${p.price} / ${p.billingPeriod.toLowerCase()}`}
                          </p>
                        </div>
                        <span className="text-[11px] font-black text-[#5423A5]">
                          {p.badgeText}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setUpgradeTargetMember(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleUpgradeMember}
                  className="px-5 py-2 rounded-xl bg-[#5423A5] hover:bg-[#431987] text-white font-bold text-xs shadow-md cursor-pointer"
                >
                  Confirm & Upgrade Tier
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
