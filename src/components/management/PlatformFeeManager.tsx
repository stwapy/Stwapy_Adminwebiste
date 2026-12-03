'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/context/ToastContext';
import {
  IndianRupee,
  Plus,
  Trash2,
  Edit2,
  Sparkles,
  ShieldCheck,
  Calculator,
  X,
  Check,
  RefreshCw,
  Clock,
  ShieldAlert,
} from 'lucide-react';

interface FeeSlab {
  id: string;
  name: string;
  minPrice: number;
  maxPrice: number;
  fee: number;
  isActive: boolean;
  description: string;
  updatedAt?: string;
}

interface BoostPlan {
  id: string;
  name: string;
  durationHours: number;
  durationLabel: string;
  price: number;
  isRefundable: false;
  isActive: boolean;
  badgeText: string;
  description: string;
  updatedAt?: string;
}

interface FeeTxn {
  id: string;
  txnNumber: string;
  listingId: string;
  listingTitle: string;
  sellerName: string;
  sellerCollege: string;
  productPrice: number;
  feeCharged: number;
  slabName?: string;
  paymentMethod: string;
  isRefundable: false;
  status: string;
  paidAt: string;
}

interface BoostTxn {
  id: string;
  txnNumber: string;
  listingId: string;
  listingTitle: string;
  sellerName: string;
  planId: string;
  planName: string;
  durationHours: number;
  amountPaid: number;
  paymentMethod: string;
  isRefundable: false;
  activatedAt: string;
  expiresAt: string;
}

interface OverviewStats {
  activeSlabsCount: number;
  totalSlabsCount: number;
  totalListingFeeRevenue: number;
  totalBoostRevenue: number;
  totalPlatformRevenue: number;
  totalPaidListings: number;
  totalBoostedOrders: number;
  activeSponsoredListings: number;
}

export default function PlatformFeeManager() {
  const { success, warning, info, error } = useToast();

  const [slabs, setSlabs] = useState<FeeSlab[]>([]);
  const [boostPlans, setBoostPlans] = useState<BoostPlan[]>([]);
  const [feeTransactions, setFeeTransactions] = useState<FeeTxn[]>([]);
  const [boostTransactions, setBoostTransactions] = useState<BoostTxn[]>([]);
  const [stats, setStats] = useState<OverviewStats>({
    activeSlabsCount: 0,
    totalSlabsCount: 0,
    totalListingFeeRevenue: 0,
    totalBoostRevenue: 0,
    totalPlatformRevenue: 0,
    totalPaidListings: 0,
    totalBoostedOrders: 0,
    activeSponsoredListings: 0,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [calculatorPrice, setCalculatorPrice] = useState<string>('450');
  const [ledgerTab, setLedgerTab] = useState<'FEES' | 'BOOSTS'>('FEES');

  // Slab Edit / Create Modal state
  const [editingSlab, setEditingSlab] = useState<FeeSlab | null>(null);
  const [isCreatingSlab, setIsCreatingSlab] = useState(false);
  const [slabFormData, setSlabFormData] = useState({
    name: '',
    minPrice: 0,
    maxPrice: 100,
    fee: 5,
    isActive: true,
    description: '',
  });

  // Boost Plan Edit Modal state
  const [editingPlan, setEditingPlan] = useState<BoostPlan | null>(null);
  const [planFormData, setPlanFormData] = useState({
    name: '',
    price: 9,
    durationHours: 24,
    durationLabel: '24 Hours',
    badgeText: 'Sponsored',
    description: '',
    isActive: true,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/business', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || 'Failed to load business overview');
      }
      const d = json.data || {};
      setSlabs(Array.isArray(d.feeSlabs) ? d.feeSlabs : []);
      setBoostPlans(Array.isArray(d.boostPlans) ? d.boostPlans : []);
      setFeeTransactions(Array.isArray(d.feeTransactions) ? d.feeTransactions : []);
      setBoostTransactions(Array.isArray(d.boostTransactions) ? d.boostTransactions : []);
      if (d.stats) setStats(d.stats);
    } catch (err: any) {
      error('Backend Connection Error', err?.message || 'Could not load live business planning data.');
    } finally {
      setLoading(false);
    }
  }, [error]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Calculator simulation against live active slabs
  const numericCalcPrice = parseFloat(calculatorPrice) || 0;
  const activeSlabs = slabs.filter((s) => s.isActive);
  const matchedSlab = activeSlabs.find(
    (s) => numericCalcPrice >= s.minPrice && numericCalcPrice <= s.maxPrice
  );
  const calculatedFee = matchedSlab ? matchedSlab.fee : 0;

  const handleToggleSlabActive = async (slab: FeeSlab) => {
    setSaving(true);
    try {
      const res = await fetch('/api/business', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'slab', id: slab.id, isActive: !slab.isActive }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Update failed');
      await loadData();
      info('Slab Status Updated', `"${slab.name}" is now ${!slab.isActive ? 'ACTIVE' : 'DISABLED'}.`);
    } catch (err: any) {
      error('Update Failed', err?.message || 'Unable to update slab status.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSlab = async (e: React.FormEvent) => {
    e.preventDefault();
    if (slabFormData.minPrice < 0 || slabFormData.maxPrice < slabFormData.minPrice) {
      warning('Invalid Range', 'Maximum price must be greater than or equal to minimum price.');
      return;
    }
    if (slabFormData.fee < 0) {
      warning('Invalid Fee', 'Listing fee cannot be negative.');
      return;
    }

    setSaving(true);
    try {
      if (editingSlab) {
        const res = await fetch('/api/business', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'slab', id: editingSlab.id, ...slabFormData }),
        });
        const json = await res.json();
        if (!res.ok || !json?.success) throw new Error(json?.message || 'Failed to update slab');
        success('Slab Updated', `"${slabFormData.name}" synced to live marketplace.`);
        setEditingSlab(null);
      } else {
        const res = await fetch('/api/business', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(slabFormData),
        });
        const json = await res.json();
        if (!res.ok || !json?.success) throw new Error(json?.message || 'Failed to create slab');
        success('Slab Created', `New fee slab "${slabFormData.name}" is now live.`);
        setIsCreatingSlab(false);
      }
      await loadData();
    } catch (err: any) {
      error('Save Failed', err?.message || 'Unable to save fee slab.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSlab = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}" from live pricing?`)) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/business?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Failed to delete slab');
      await loadData();
      warning('Slab Removed', `"${name}" removed from live fee slabs.`);
    } catch (err: any) {
      error('Delete Failed', err?.message || 'Unable to delete slab.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetToDefaults = async () => {
    if (!confirm('Reset all listing fee slabs to official Stwapy defaults (₹5, ₹10, ₹15, ₹20, ₹30, ₹50)?')) return;
    setSaving(true);
    try {
      const res = await fetch('/api/business', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset_slabs' }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Reset failed');
      await loadData();
      success('Slabs Reset', 'Default price-range fee slabs restored on backend.');
    } catch (err: any) {
      error('Reset Failed', err?.message || 'Unable to reset fee slabs.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleBoostActive = async (plan: BoostPlan) => {
    setSaving(true);
    try {
      const res = await fetch('/api/business', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'boost_plan', id: plan.id, isActive: !plan.isActive }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Update failed');
      await loadData();
      info('Boost Plan Updated', `"${plan.name}" is now ${!plan.isActive ? 'ACTIVE' : 'PAUSED'}.`);
    } catch (err: any) {
      error('Update Failed', err?.message || 'Unable to update Sponsored Boost plan.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBoostPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    if (planFormData.price <= 0 || planFormData.durationHours <= 0) {
      warning('Invalid Plan', 'Price and duration hours must be greater than zero.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/business', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'boost_plan',
          id: editingPlan.id,
          ...planFormData,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Update failed');
      setEditingPlan(null);
      await loadData();
      success('Boost Plan Saved', `"${planFormData.name}" updated cleanly (Non-Refundable).`);
    } catch (err: any) {
      error('Save Failed', err?.message || 'Unable to update Sponsored Boost plan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Overview */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Live Revenue & Non-Refundable Business Governance</span>
            </div>
            <h2 className="text-xl font-black text-[#222222] tracking-tight">
              Listing Fee Slabs & Sponsored Boost Planning
            </h2>
            <p className="text-xs text-[#6B7280]">
              Manage dynamic price-range listing fees and Sponsored Product Boost tiers (24h ₹9 / 3d ₹19 / 5d ₹39 — strictly non-refundable).
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              disabled={loading || saving}
              onClick={loadData}
              className="px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F5F5F7] text-xs font-bold text-[#6B7280] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleResetToDefaults}
              className="px-3.5 py-2 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F5F5F7] text-xs font-bold text-[#6B7280] transition-colors cursor-pointer disabled:opacity-50"
            >
              Reset Fee Defaults
            </button>
            <button
              type="button"
              onClick={() => {
                setSlabFormData({
                  name: '',
                  minPrice: 0,
                  maxPrice: 500,
                  fee: 10,
                  isActive: true,
                  description: '',
                });
                setIsCreatingSlab(true);
              }}
              className="px-4 py-2 rounded-xl bg-[#5423A5] hover:bg-[#451B88] text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#5423A5]/25 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Price Slab</span>
            </button>
          </div>
        </div>

        {/* Real Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-[#E5E7EB]">
          <div className="p-4 rounded-xl bg-[#F5F5F7]">
            <p className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Active Fee Slabs</p>
            <p className="text-2xl font-black text-[#5423A5] mt-1">
              {stats.activeSlabsCount} of {stats.totalSlabsCount}
            </p>
            <p className="text-[10px] text-emerald-600 font-medium mt-0.5">Live on Seller Post page</p>
          </div>

          <div className="p-4 rounded-xl bg-[#F5F5F7]">
            <p className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Listing Fee Revenue</p>
            <p className="text-2xl font-black text-emerald-600 mt-1">
              ₹{stats.totalListingFeeRevenue.toLocaleString('en-IN')}
            </p>
            <p className="text-[10px] text-[#6B7280] mt-0.5">{stats.totalPaidListings} paid listings</p>
          </div>

          <div className="p-4 rounded-xl bg-[#F5F5F7]">
            <p className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Sponsored Boost Revenue</p>
            <p className="text-2xl font-black text-amber-600 mt-1">
              ₹{stats.totalBoostRevenue.toLocaleString('en-IN')}
            </p>
            <p className="text-[10px] text-[#6B7280] mt-0.5">
              {stats.totalBoostedOrders} boosts • {stats.activeSponsoredListings} active now
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F5F5F7]">
            <p className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Total Platform Revenue</p>
            <p className="text-2xl font-black text-[#222222] mt-1">
              ₹{stats.totalPlatformRevenue.toLocaleString('en-IN')}
            </p>
            <p className="text-[10px] text-rose-600 font-bold mt-0.5">100% Non-Refundable</p>
          </div>
        </div>
      </div>

      {/* Sponsored Product Boost Business Model */}
      <div className="bg-white rounded-2xl border border-amber-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-amber-100 bg-gradient-to-r from-amber-50 via-white to-orange-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-amber-800 text-xs font-black uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Sponsored Product Boost Plans</span>
            </div>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Boosted products show a Sponsored badge, appear in Sponsored Picks, and pin to top search results until expiry.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold self-start sm:self-center">
            <ShieldAlert className="w-3.5 h-3.5" />
            All Boosts Are Non-Refundable
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5">
          {boostPlans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between transition-all ${
                plan.isActive ? 'border-amber-200 bg-amber-50/30' : 'border-slate-200 bg-slate-50 opacity-75'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                      <Clock className="w-3 h-3" />
                      {plan.durationLabel}
                    </span>
                    <h3 className="text-sm font-black text-slate-900 mt-2">{plan.name}</h3>
                  </div>
                  <p className="text-2xl font-black text-[#5423A5]">₹{plan.price}</p>
                </div>

                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{plan.description}</p>
              </div>

              <div className="pt-4 mt-4 border-t border-amber-100 flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold text-rose-600 uppercase">Non-Refundable</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleToggleBoostActive(plan)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                      plan.isActive
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {plan.isActive ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPlan(plan);
                      setPlanFormData({
                        name: plan.name,
                        price: plan.price,
                        durationHours: plan.durationHours,
                        durationLabel: plan.durationLabel,
                        badgeText: plan.badgeText,
                        description: plan.description,
                        isActive: plan.isActive,
                      });
                    }}
                    className="p-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F5F5F7] text-[#5423A5] cursor-pointer"
                    title="Edit Boost Plan"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Real-time Policy Calculator Simulator */}
      <div className="bg-gradient-to-r from-purple-50 via-white to-orange-50 rounded-2xl border border-[#5423A5]/20 p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-[#5423A5] text-white">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#222222]">Live Price-Range Listing Fee Simulator</h3>
            <p className="text-[11px] text-[#6B7280]">
              Preview the exact listing fee charged to a seller based on your active backend slabs.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Enter Item Asking Price (INR ₹):</label>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                min="0"
                value={calculatorPrice}
                onChange={(e) => setCalculatorPrice(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#E5E7EB] rounded-xl text-sm font-bold text-[#222222] focus:outline-none focus:border-[#5423A5]"
                placeholder="e.g. 450"
              />
            </div>
          </div>

          <div className="p-3 bg-white rounded-xl border border-[#E5E7EB] space-y-1 sm:col-span-2 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Matched Policy Slab</span>
              <p className="text-xs font-bold text-[#5423A5] truncate max-w-xs">
                {matchedSlab ? matchedSlab.name : 'No active slab for this price'}
              </p>
              {matchedSlab && (
                <p className="text-[10px] text-slate-500">
                  Range: ₹{matchedSlab.minPrice.toLocaleString('en-IN')} - ₹{matchedSlab.maxPrice.toLocaleString('en-IN')}
                </p>
              )}
            </div>

            <div className="flex items-center gap-4 text-right">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Listing Fee</span>
                <p className="text-2xl font-black text-[#5423A5]">₹{calculatedFee}</p>
              </div>
              <div className="pl-4 border-l border-slate-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Policy</span>
                <p className="text-xs font-bold text-rose-600">Non-Refundable</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Price-Range Fee Slabs Table */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#E5E7EB] flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-[#222222]">Configured Price-Range Listing Fee Slabs</h3>
            <p className="text-xs text-[#6B7280]">
              Stored in Odisha backend and applied live when students publish new listings.
            </p>
          </div>
          <span className="text-xs font-mono font-bold bg-[#F1EAFE] text-[#5423A5] px-3 py-1 rounded-full border border-[#5423A5]/20">
            {slabs.length} Slabs
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F5F7] border-b border-[#E5E7EB] text-[#6B7280] font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Slab Name / Description</th>
                <th className="py-3.5 px-4">Price Range (INR ₹)</th>
                <th className="py-3.5 px-4">Listing Fee</th>
                <th className="py-3.5 px-4">Effective Rate</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {slabs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500 text-xs">
                    {loading ? 'Loading live slabs...' : 'No price-range slabs configured.'}
                  </td>
                </tr>
              ) : (
                slabs.map((slab) => {
                  const midPrice = (slab.minPrice + Math.min(slab.maxPrice, 15000)) / 2;
                  const effectiveRate = midPrice > 0 ? ((slab.fee / midPrice) * 100).toFixed(1) : '0';

                  return (
                    <tr key={slab.id} className="hover:bg-[#F5F5F7]/60 transition-colors">
                      <td className="py-4 px-4">
                        <div className="space-y-0.5">
                          <strong className="text-[#222222] font-bold block text-xs">{slab.name}</strong>
                          <p className="text-[11px] text-[#6B7280]">{slab.description}</p>
                        </div>
                      </td>

                      <td className="py-4 px-4 font-mono">
                        <span className="font-bold text-slate-800">
                          ₹{slab.minPrice.toLocaleString('en-IN')}
                        </span>
                        <span className="text-slate-400 mx-1.5">to</span>
                        <span className="font-bold text-slate-800">
                          {slab.maxPrice >= 999999 ? '∞' : `₹${slab.maxPrice.toLocaleString('en-IN')}`}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-xl bg-purple-50 text-[#5423A5] font-black text-sm border border-purple-200">
                          ₹{slab.fee}
                        </span>
                      </td>

                      <td className="py-4 px-4 text-[#6B7280] text-xs">~{effectiveRate}% avg</td>

                      <td className="py-4 px-4 text-center">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleToggleSlabActive(slab)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                            slab.isActive
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border border-slate-200'
                          }`}
                        >
                          {slab.isActive ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                          <span>{slab.isActive ? 'Active' : 'Disabled'}</span>
                        </button>
                      </td>

                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSlab(slab);
                              setSlabFormData({
                                name: slab.name,
                                minPrice: slab.minPrice,
                                maxPrice: slab.maxPrice,
                                fee: slab.fee,
                                isActive: slab.isActive,
                                description: slab.description,
                              });
                            }}
                            className="p-1.5 rounded-lg border border-[#E5E7EB] hover:bg-[#F5F5F7] text-[#5423A5] transition-colors cursor-pointer"
                            title="Edit Slab"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleDeleteSlab(slab.id, slab.name)}
                            className="p-1.5 rounded-lg border border-[#E5E7EB] hover:bg-rose-50 text-rose-600 transition-colors cursor-pointer"
                            title="Delete Slab"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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

      {/* Live Revenue Ledger: Listing Fees + Sponsored Boosts */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-sm text-[#222222]">Live Revenue & Non-Refundable Payment Ledger</h3>
            <p className="text-xs text-[#6B7280]">
              Real transactions recorded in backend-odisha (Listing Fees & Sponsored Boosts).
            </p>
          </div>
          <div className="flex items-center gap-1.5 bg-[#F5F5F7] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setLedgerTab('FEES')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                ledgerTab === 'FEES' ? 'bg-[#5423A5] text-white' : 'text-slate-600'
              }`}
            >
              Listing Fees ({feeTransactions.length})
            </button>
            <button
              type="button"
              onClick={() => setLedgerTab('BOOSTS')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                ledgerTab === 'BOOSTS' ? 'bg-amber-600 text-white' : 'text-slate-600'
              }`}
            >
              Sponsored Boosts ({boostTransactions.length})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {ledgerTab === 'FEES' ? (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F5F7] border-b border-[#E5E7EB] text-[#6B7280] font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 px-4">Listing Title</th>
                  <th className="py-3 px-4">Seller & Campus</th>
                  <th className="py-3 px-4">Item Price</th>
                  <th className="py-3 px-4">Fee Paid</th>
                  <th className="py-3 px-4">Policy</th>
                  <th className="py-3 px-4 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {feeTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500 text-xs">
                      No listing fee transactions recorded yet. Real seller posts will appear here automatically.
                    </td>
                  </tr>
                ) : (
                  feeTransactions.map((t) => (
                    <tr key={t.id} className="hover:bg-[#F5F5F7]/50">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#5423A5] text-xs">{t.txnNumber}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900 max-w-xs truncate">{t.listingTitle}</td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-800 block text-xs">{t.sellerName}</span>
                        <span className="text-[11px] text-slate-500">{t.sellerCollege}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-700 font-bold">
                        ₹{Number(t.productPrice || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-lg bg-purple-100 text-[#5423A5] font-black text-xs">
                          ₹{t.feeCharged}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-rose-50 text-rose-700">
                          Non-Refundable ({t.paymentMethod})
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right text-[11px] text-slate-500 font-mono">
                        {new Date(t.paidAt).toLocaleDateString('en-IN')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F5F7] border-b border-[#E5E7EB] text-[#6B7280] font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 px-4">Sponsored Listing</th>
                  <th className="py-3 px-4">Seller</th>
                  <th className="py-3 px-4">Boost Plan</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Policy</th>
                  <th className="py-3 px-4 text-right">Expires At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {boostTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500 text-xs">
                      No Sponsored Boost purchases recorded yet.
                    </td>
                  </tr>
                ) : (
                  boostTransactions.map((b) => (
                    <tr key={b.id} className="hover:bg-[#F5F5F7]/50">
                      <td className="py-3.5 px-4 font-mono font-bold text-amber-700 text-xs">{b.txnNumber}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900 max-w-xs truncate">{b.listingTitle}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-800">{b.sellerName}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-700">{b.planName}</td>
                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-lg bg-amber-100 text-amber-800 font-black text-xs">
                          ₹{b.amountPaid}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-rose-50 text-rose-700">
                          Non-Refundable ({b.paymentMethod})
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right text-[11px] text-slate-500 font-mono">
                        {new Date(b.expiresAt).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal: Edit or Create Slab */}
      {(editingSlab || isCreatingSlab) && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h3 className="font-bold text-base text-[#222222]">
                {editingSlab ? `Edit Slab: ${editingSlab.name}` : 'Add New Price-Range Fee Slab'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditingSlab(null);
                  setIsCreatingSlab(false);
                }}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSlab} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Slab Name *</label>
                <input
                  type="text"
                  required
                  value={slabFormData.name}
                  onChange={(e) => setSlabFormData({ ...slabFormData, name: e.target.value })}
                  placeholder="e.g. Core Textbooks (₹101 - ₹500)"
                  className="w-full p-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs font-semibold focus:outline-none focus:border-[#5423A5]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Min Price (INR ₹) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={slabFormData.minPrice}
                    onChange={(e) =>
                      setSlabFormData({ ...slabFormData, minPrice: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full p-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs font-semibold focus:outline-none focus:border-[#5423A5]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Max Price (INR ₹) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={slabFormData.maxPrice}
                    onChange={(e) =>
                      setSlabFormData({ ...slabFormData, maxPrice: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full p-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs font-semibold focus:outline-none focus:border-[#5423A5]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Listing Fee (INR ₹, Non-Refundable) *</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={slabFormData.fee}
                  onChange={(e) =>
                    setSlabFormData({ ...slabFormData, fee: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full p-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs font-bold text-[#5423A5] focus:outline-none focus:border-[#5423A5]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Description</label>
                <textarea
                  rows={2}
                  value={slabFormData.description}
                  onChange={(e) => setSlabFormData({ ...slabFormData, description: e.target.value })}
                  placeholder="e.g. Standard non-refundable listing fee for textbooks"
                  className="w-full p-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs focus:outline-none focus:border-[#5423A5]"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={slabFormData.isActive}
                  onChange={(e) => setSlabFormData({ ...slabFormData, isActive: e.target.checked })}
                  className="w-4 h-4 text-[#5423A5] rounded"
                />
                <span className="font-bold text-slate-700">Active (Immediately enforce on website)</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => {
                    setEditingSlab(null);
                    setIsCreatingSlab(false);
                  }}
                  className="px-4 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#6B7280] hover:bg-[#F5F5F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#5423A5] hover:bg-[#451B88] text-white text-xs font-bold shadow-md shadow-[#5423A5]/25 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Fee Slab'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Boost Plan */}
      {editingPlan && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h3 className="font-bold text-base text-[#222222]">Edit Sponsored Boost Plan</h3>
              <button
                type="button"
                onClick={() => setEditingPlan(null)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBoostPlan} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Plan Name *</label>
                <input
                  type="text"
                  required
                  value={planFormData.name}
                  onChange={(e) => setPlanFormData({ ...planFormData, name: e.target.value })}
                  className="w-full p-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Price (INR ₹, Non-Refundable) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={planFormData.price}
                    onChange={(e) =>
                      setPlanFormData({ ...planFormData, price: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full p-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs font-bold text-[#5423A5]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Duration (Hours) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={planFormData.durationHours}
                    onChange={(e) =>
                      setPlanFormData({ ...planFormData, durationHours: parseInt(e.target.value, 10) || 24 })
                    }
                    className="w-full p-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Duration Label</label>
                  <input
                    type="text"
                    required
                    value={planFormData.durationLabel}
                    onChange={(e) => setPlanFormData({ ...planFormData, durationLabel: e.target.value })}
                    className="w-full p-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Badge Text</label>
                  <input
                    type="text"
                    required
                    value={planFormData.badgeText}
                    onChange={(e) => setPlanFormData({ ...planFormData, badgeText: e.target.value })}
                    className="w-full p-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Description</label>
                <textarea
                  rows={2}
                  value={planFormData.description}
                  onChange={(e) => setPlanFormData({ ...planFormData, description: e.target.value })}
                  className="w-full p-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold text-[11px]">
                Policy Lock: Sponsored Boost plans are permanently non-refundable (`isRefundable: false`).
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="px-4 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#6B7280]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#5423A5] hover:bg-[#451B88] text-white text-xs font-bold disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Boost Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
