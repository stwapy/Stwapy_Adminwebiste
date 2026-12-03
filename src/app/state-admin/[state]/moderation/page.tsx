'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { adminApi, ModerationListing } from '@/lib/admin-api';
import { useToast } from '@/context/ToastContext';
import {
  Layers,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Building2,
  MapPin,
  Tag,
  ShieldCheck,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';

export default function StateListingModerationPage() {
  const params = useParams();
  const stateCode = (params?.state as string)?.toUpperCase() || 'OD';
  const { success, error } = useToast();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [listings, setListings] = useState<ModerationListing[]>([]);
  const [filterStatus, setFilterStatus] = useState<'PENDING' | 'ALL' | 'ACTIVE' | 'REJECTED'>('PENDING');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected listing for detailed inspection / action
  const [selectedListing, setSelectedListing] = useState<ModerationListing | null>(null);
  const [actionNotes, setActionNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionType, setActionType] = useState<'APPROVE' | 'REJECT' | null>(null);

  const loadListings = async () => {
    try {
      setRefreshing(true);
      const [pendingRes, allRes] = await Promise.all([
        adminApi.getStatePendingListings(stateCode).catch(() => []),
        adminApi.getAllStateListings(stateCode).catch(() => []),
      ]);

      // Combine and deduplicate
      const map = new Map<string, ModerationListing>();
      (allRes || []).forEach((item: ModerationListing) => map.set(item.id, item));
      (pendingRes || []).forEach((item: ModerationListing) => map.set(item.id, item));

      setListings(Array.from(map.values()));
    } catch (err: any) {
      error('Failed to load listings', err?.message || 'Check state backend connection.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadListings();
  }, [stateCode]);

  const handleModerate = async (status: 'ACTIVE' | 'REJECTED') => {
    if (!selectedListing) return;
    try {
      setActionLoading(true);
      await adminApi.moderateListing(selectedListing.id, status, actionNotes, stateCode);
      success(
        status === 'ACTIVE' ? 'Listing Approved' : 'Listing Rejected',
        `Listing "${selectedListing.title}" marked as ${status}.`
      );

      // Update local state
      setListings((prev) =>
        prev.map((item) =>
          item.id === selectedListing.id
            ? { ...item, status, moderationNotes: actionNotes }
            : item
        )
      );

      setSelectedListing(null);
      setActionNotes('');
      setActionType(null);
    } catch (err: any) {
      error('Moderation action failed', err?.message);
    } finally {
      setActionLoading(false);
    }
  };

  const filteredListings = listings.filter((item) => {
    if (filterStatus === 'PENDING') {
      if (item.status !== 'PENDING_MODERATION') return false;
    } else if (filterStatus === 'ACTIVE') {
      if (item.status !== 'ACTIVE') return false;
    } else if (filterStatus === 'REJECTED') {
      if (item.status !== 'REJECTED') return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchSeller = item.sellerName.toLowerCase().includes(q);
      const matchCampus = (item.institutionName || '').toLowerCase().includes(q);
      const matchDistrict = (item.district || '').toLowerCase().includes(q);
      return matchTitle || matchSeller || matchCampus || matchDistrict;
    }

    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Layers className="w-6 h-6 text-amber-400" />
            <span>Campus Listings Moderation</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Review, approve, or reject student marketplace posts in {stateCode} before campus publication.
          </p>
        </div>

        <button
          onClick={loadListings}
          disabled={refreshing}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 text-xs font-semibold transition-all self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-amber-400' : ''}`} />
          <span>Refresh Queue</span>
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
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Pending Review ({listings.filter((l) => l.status === 'PENDING_MODERATION').length})
          </button>
          <button
            onClick={() => setFilterStatus('ACTIVE')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterStatus === 'ACTIVE'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Active Approved ({listings.filter((l) => l.status === 'ACTIVE').length})
          </button>
          <button
            onClick={() => setFilterStatus('REJECTED')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterStatus === 'REJECTED'
                ? 'bg-rose-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Rejected ({listings.filter((l) => l.status === 'REJECTED').length})
          </button>
          <button
            onClick={() => setFilterStatus('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterStatus === 'ALL'
                ? 'bg-slate-700 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All Items ({listings.length})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by title, seller, campus..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
          />
        </div>
      </div>

      {/* Listings Grid */}
      {loading ? (
        <div className="py-20 text-center text-xs text-amber-400 font-mono">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
          <span>Synchronizing state listings queue...</span>
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="p-12 rounded-3xl bg-slate-900/40 border border-slate-800 text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
          <h3 className="text-sm font-bold text-white">No listings found in this filter</h3>
          <p className="text-xs text-slate-400">
            {filterStatus === 'PENDING'
              ? 'All submitted student posts have been reviewed!'
              : 'Try selecting a different status filter or clearing your search query.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredListings.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition-all p-4 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                {/* Images preview & badge */}
                <div className="relative h-44 rounded-xl overflow-hidden bg-slate-950 border border-slate-800/80">
                  {item.images && item.images.length > 0 ? (
                    <img
                      src={item.images[0].url}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-600 text-xs">
                      No Photo Provided
                    </div>
                  )}

                  <div className="absolute top-2.5 left-2.5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-md border ${
                        item.status === 'ACTIVE'
                          ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                          : item.status === 'REJECTED'
                          ? 'bg-rose-950/80 text-rose-300 border-rose-500/40'
                          : 'bg-amber-950/80 text-amber-300 border-amber-500/40'
                      }`}
                    >
                      {item.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-slate-950/90 text-white font-mono font-black text-xs border border-slate-700/60">
                    ₹{item.price.toLocaleString('en-IN')}
                  </div>
                </div>

                {/* Content */}
                <div>
                  <h3 className="font-bold text-white text-sm line-clamp-1">{item.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Metadata tags */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800">
                    <MapPin className="w-3 h-3 text-emerald-400" />
                    <span>{item.district}</span>
                  </span>
                  {item.institutionName && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 truncate max-w-[180px]">
                      <Building2 className="w-3 h-3 text-indigo-400 shrink-0" />
                      <span className="truncate">{item.institutionName}</span>
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800">
                    {item.condition}
                  </span>
                </div>

                {/* Seller info */}
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-medium text-slate-300 truncate">{item.sellerName}</span>
                    {item.sellerVerificationStatus === 'VERIFIED' && (
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    )}
                  </div>
                  <span className="text-[10px] text-slate-500">
                    {new Date(item.createdAt).toLocaleDateString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center gap-2">
                <button
                  onClick={() => {
                    setSelectedListing(item);
                    setActionType(null);
                  }}
                  className="flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-slate-400" />
                  <span>Inspect</span>
                </button>

                {item.status === 'PENDING_MODERATION' && (
                  <>
                    <button
                      onClick={() => {
                        setSelectedListing(item);
                        setActionType('APPROVE');
                      }}
                      className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => {
                        setSelectedListing(item);
                        setActionType('REJECT');
                      }}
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

      {/* Moderation Inspection / Action Modal */}
      {selectedListing && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase font-bold tracking-wider text-amber-400">
                  Moderation Inspector • {selectedListing.stateCode}
                </span>
                <h2 className="text-xl font-bold text-white mt-1">{selectedListing.title}</h2>
              </div>
              <button
                onClick={() => setSelectedListing(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            {/* Images Gallery */}
            {selectedListing.images && selectedListing.images.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {selectedListing.images.map((img, idx) => (
                  <img
                    key={idx}
                    src={img.url}
                    alt={selectedListing.title}
                    className="w-full h-48 object-cover rounded-2xl border border-slate-800"
                  />
                ))}
              </div>
            )}

            {/* Product Details */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Price</span>
                <p className="text-lg font-black text-white mt-0.5">
                  ₹{selectedListing.price.toLocaleString('en-IN')}{' '}
                  <span className="text-xs font-normal text-slate-400">
                    ({selectedListing.isNegotiable ? 'Negotiable' : 'Fixed'})
                  </span>
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Condition</span>
                <p className="text-sm font-bold text-white mt-1">{selectedListing.condition}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Location & Campus</span>
                <p className="text-sm font-semibold text-white mt-1">
                  {selectedListing.district} • {selectedListing.institutionName || 'Not specified'}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">Handoff: {selectedListing.meetingArea}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Seller Student</span>
                <p className="text-sm font-semibold text-white mt-1">{selectedListing.sellerName}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{selectedListing.sellerEmail}</p>
              </div>
            </div>

            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold">Product Description</span>
              <p className="text-xs text-slate-300 mt-1 bg-slate-950 p-3 rounded-xl border border-slate-800 leading-relaxed whitespace-pre-wrap">
                {selectedListing.description}
              </p>
            </div>

            {/* Moderation Action Form */}
            <div className="space-y-3 pt-4 border-t border-slate-800">
              <label className="text-xs font-bold text-slate-300 block">
                Moderation Notes / Feedback to Student Seller (Optional for approval, recommended for rejection):
              </label>
              <textarea
                value={actionNotes}
                onChange={(e) => setActionNotes(e.target.value)}
                placeholder="e.g. Approved for university feed, or Please upload clearer photos of the textbook edition."
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => setSelectedListing(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>

                <button
                  onClick={() => handleModerate('REJECTED')}
                  disabled={actionLoading}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-950/50 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Reject Listing</span>
                </button>

                <button
                  onClick={() => handleModerate('ACTIVE')}
                  disabled={actionLoading}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-950/50 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approve for Campus</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
