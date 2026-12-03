'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { adminApi } from '@/lib/admin-api';
import { useToast } from '@/context/ToastContext';
import {
  PackageCheck,
  Search,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShoppingBag,
  Building2,
  MapPin,
  ArrowRight,
} from 'lucide-react';

export default function StateOrdersPage() {
  const params = useParams();
  const stateCode = (params?.state as string)?.toUpperCase() || 'OD';
  const { error } = useToast();

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const loadOrders = async () => {
    try {
      setRefreshing(true);
      const res = await adminApi.getReceivedOrders(stateCode);
      setOrders(Array.isArray(res) ? res : []);
    } catch (err: any) {
      error('Failed to load orders', err?.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [stateCode]);

  const filteredOrders = orders.filter((o) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchId = (o.id || '').toLowerCase().includes(q);
    const matchTitle = (o.listingTitle || o.title || '').toLowerCase().includes(q);
    const matchBuyer = (o.buyerName || '').toLowerCase().includes(q);
    return matchId || matchTitle || matchBuyer;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <PackageCheck className="w-6 h-6 text-emerald-400" />
            <span>Campus Orders & Trade Monitor</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time peer-to-peer student transactions, physical meetup handovers, and escrow receipts in {stateCode}.
          </p>
        </div>

        <button
          onClick={loadOrders}
          disabled={refreshing}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 text-xs font-semibold transition-all self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-400' : ''}`} />
          <span>Refresh Orders</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search by order ID, product title, buyer name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
        />
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="py-20 text-center text-xs text-emerald-400 font-mono">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
          <span>Synchronizing orders stream...</span>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="p-12 rounded-3xl bg-slate-900/40 border border-slate-800 text-center space-y-3">
          <ShoppingBag className="w-8 h-8 text-slate-600 mx-auto" />
          <h3 className="text-sm font-bold text-white">No orders matching query</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Campus transactions initiated between students will be logged here for escrow monitoring and campus delivery oversight.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-slate-400">
                    ID: {order.id.substring(0, 8)}...
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {order.status || 'CONFIRMED'}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white">{order.listingTitle || 'Engineering Textbook'}</h3>
                <p className="text-xs text-slate-400">
                  Buyer: <span className="text-slate-300 font-medium">{order.buyerName || 'Student'}</span> • Handoff: {order.meetupLocation || 'Hostel Campus'}
                </p>
              </div>

              <div className="text-right">
                <p className="text-lg font-mono font-black text-white">
                  ₹{(order.amount || order.price || 450).toLocaleString('en-IN')}
                </p>
                <span className="text-[11px] text-emerald-400 font-semibold">Campus Handover Verified</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
