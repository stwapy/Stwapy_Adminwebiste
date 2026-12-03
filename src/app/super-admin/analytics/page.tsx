'use client';

import React, { useState, useEffect } from 'react';
import { adminApi, SheetsAnalytics } from '@/lib/admin-api';
import StatsCard from '@/components/layout/StatsCard';
import {
  BarChart3,
  TrendingUp,
  Users,
  Layers,
  GraduationCap,
  ShieldCheck,
  ShoppingBag,
  IndianRupee,
  RefreshCw,
} from 'lucide-react';

export default function CentralAnalyticsPage() {
  const [analytics, setAnalytics] = useState<SheetsAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const loadAnalytics = () => {
    setLoading(true);
    adminApi.getSheetsAnalytics()
      .then(setAnalytics)
      .catch(() => setAnalytics(null))
      .finally(() => setLoading(false));
  };

  useEffect(loadAnalytics, []);

  const setupSheets = async () => {
    setSyncing(true);
    try {
      await adminApi.setupSheetsAnalytics();
      loadAnalytics();
    } finally {
      setSyncing(false);
    }
  };

  const money = (value: number) => `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-purple-400" />
            <h1 className="text-xl sm:text-2xl font-black text-white">
              Central Platform Analytics & Growth
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Live revenue and demand analytics from the Google Sheets transaction ledger.
          </p>
        </div>
        <button onClick={setupSheets} disabled={syncing || analytics?.configured} className="px-4 py-2 rounded-xl bg-purple-600/30 border border-purple-500/40 text-purple-200 text-xs font-bold flex items-center gap-2 disabled:opacity-50">
          <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
          {analytics?.configured ? 'Sheets Connected' : 'Initialize Sheets'}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Student GMV Volume"
          value={analytics ? money(analytics.revenue) : loading ? '...' : 'Not connected'}
          subtitle="Completed BUY and SELL transaction amounts"
          trend={`${analytics?.transactionCount || 0} ledger rows`}
          trendPositive={true}
          icon={IndianRupee}
          variant="purple"
        />
        <StatsCard
          title="Campus Reach"
          value={analytics?.buyCount ?? (loading ? '...' : 0)}
          subtitle="BUY events recorded"
          trend={`${analytics?.sellCount || 0} SELL events`}
          trendPositive={true}
          icon={GraduationCap}
          variant="emerald"
        />
        <StatsCard
          title="Verification Rate"
          value={analytics?.topBuyingAreas?.length || 0}
          subtitle="Areas with recorded demand"
          trend="Ranked by buy orders"
          trendPositive={true}
          icon={ShieldCheck}
          variant="cyan"
        />
        <StatsCard
          title="Average Item Save"
          value={analytics?.topCollegeBuyers?.length || 0}
          subtitle="Colleges with recorded buyers"
          trend="Ranked by buy orders"
          trendPositive={true}
          icon={ShoppingBag}
          variant="amber"
        />
      </div>

      {/* Demand breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-white">High-buying areas</h2>
          <div className="space-y-3">
            {(analytics?.topBuyingAreas || []).map((item, index) => (
              <div key={item.name} className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">{index + 1}. {item.name}</span>
                  <span className="font-mono text-purple-400 font-bold">{item.orders} buys</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (item.orders / Math.max(1, analytics?.topBuyingAreas?.[0]?.orders || 1)) * 100)}%` }}
                  />
                </div>
                <span className="text-[11px] text-slate-400">{money(item.amount)} recorded</span>
              </div>
            ))}
            {!loading && !analytics?.topBuyingAreas?.length && <p className="text-xs text-slate-500">No BUY events recorded yet.</p>}
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-white">Top college buyers</h2>
          <div className="space-y-3">
            {(analytics?.topCollegeBuyers || []).map((item, index) => (
              <div key={item.name} className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">{index + 1}. {item.name}</span>
                  <span className="font-mono text-slate-300 font-bold">{item.orders} buys</span>
                </div>
                <span className="text-[11px] text-slate-400">{money(item.amount)} purchased</span>
              </div>
            ))}
            {!loading && !analytics?.topCollegeBuyers?.length && <p className="text-xs text-slate-500">No college buyer data recorded yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
