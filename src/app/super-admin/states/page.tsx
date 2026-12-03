'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { adminApi, StateServiceInfo } from '@/lib/admin-api';
import { ALL_INDIAN_STATES } from '@/lib/constants';
import { useToast } from '@/context/ToastContext';
import {
  Globe2,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Edit,
  Save,
  X,
  Server,
  Building2,
  Sparkles,
} from 'lucide-react';

export default function StateRegistryPage() {
  const { success, error } = useToast();
  const [states, setStates] = useState<StateServiceInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('all');

  // Modal / Editing State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [formStateCode, setFormStateCode] = useState('');
  const [formStateName, setFormStateName] = useState('');
  const [formServiceUrl, setFormServiceUrl] = useState('');
  const [formIsActive, setFormIsActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadStates = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getStates();
      setStates(data);
    } catch (err: any) {
      error('Failed to load state registry', err?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStates();
  }, []);

  const openRegisterModal = (prefill?: any) => {
    if (prefill) {
      setEditingCode(prefill.stateCode);
      setFormStateCode(prefill.stateCode);
      setFormStateName(prefill.stateName);
      setFormServiceUrl(prefill.serviceUrl || `http://localhost:${prefill.port || 4002}`);
      setFormIsActive(Boolean(prefill.isActive));
    } else {
      setEditingCode(null);
      setFormStateCode('');
      setFormStateName('');
      setFormServiceUrl('');
      setFormIsActive(true);
    }
    setIsModalOpen(true);
  };

  const handleSaveState = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formStateCode || !formStateName) {
      error('Missing Fields', 'State code and state name are required.');
      return;
    }

    try {
      setSubmitting(true);
      await adminApi.registerOrUpdateState({
        stateCode: formStateCode.toUpperCase(),
        stateName: formStateName,
        serviceUrl: formServiceUrl,
        isActive: formIsActive,
        supportedFeatures: ['MARKETPLACE', 'INSTITUTIONS', 'MESSAGING', 'STUDENT_VERIFICATION', 'MODERATION'],
      });
      success(
        `State ${formStateName} (${formStateCode.toUpperCase()}) Saved`,
        'State gateway configuration updated in Central Control Plane registry.'
      );
      setIsModalOpen(false);
      loadStates();
    } catch (err: any) {
      error('Failed to save state', err?.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Combine fetched states with Indian state master list
  const combinedList = ALL_INDIAN_STATES.map((base) => {
    const registered = states.find((s) => s.stateCode.toUpperCase() === base.code.toUpperCase());
    return {
      stateCode: base.code,
      stateName: base.name,
      capital: base.capital,
      districtsCount: base.districtsCount,
      port: base.port,
      isActive: registered ? registered.isActive : base.isActive,
      serviceUrl: registered ? registered.serviceUrl : base.serviceUrl,
      supportedFeatures: registered?.supportedFeatures || ['MARKETPLACE'],
    };
  });

  const filtered = combinedList.filter((st) => {
    const matchesSearch =
      st.stateName.toLowerCase().includes(search.toLowerCase()) ||
      st.stateCode.toLowerCase().includes(search.toLowerCase()) ||
      st.capital.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;
    if (filterActive === 'active') return st.isActive;
    if (filterActive === 'inactive') return !st.isActive;
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900/80 border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Globe2 className="w-5 h-5 text-purple-400" />
            <h1 className="text-xl sm:text-2xl font-black text-white">
              State Registry & Multi-Tenant Gateways
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Dynamic service discovery and gateway routing for all 28 Indian States & 8 Union Territories.
          </p>
        </div>

        <button
          onClick={() => openRegisterModal()}
          className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-950/50 transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Onboard New State Gateway</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search state name, code, capital..."
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-xl text-xs">
          {(['all', 'active', 'inactive'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setFilterActive(filter)}
              className={`px-3 py-1.5 rounded-lg font-bold capitalize transition-all cursor-pointer ${
                filterActive === filter
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* States Table */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">State Code</th>
                <th className="px-6 py-4">State & Capital</th>
                <th className="px-6 py-4">Data Plane Service Gateway</th>
                <th className="px-6 py-4">Districts</th>
                <th className="px-6 py-4">Routing Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((st) => (
                <tr key={st.stateCode} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-white">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-purple-300 font-mono text-xs">
                      {st.stateCode}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-white text-sm">{st.stateName}</p>
                    <p className="text-[11px] text-slate-400">Capital: {st.capital}</p>
                  </td>
                  <td className="px-6 py-4 font-mono text-[11px] text-slate-300">
                    {st.serviceUrl ? (
                      <span className="text-emerald-400">{st.serviceUrl}</span>
                    ) : (
                      <span className="text-slate-500">Unconfigured (Port {st.port})</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-slate-300 font-mono">{st.districtsCount} Districts</td>
                  <td className="px-6 py-4">
                    {st.isActive ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 inline-flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        ACTIVE GATEWAY
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-400">
                        INACTIVE / PLANNED
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => openRegisterModal(st)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] transition-colors cursor-pointer"
                    >
                      Configure
                    </button>
                    {st.isActive && (
                      <Link
                        href={`/state-admin/${st.stateCode.toLowerCase()}`}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300 font-bold text-[11px] border border-emerald-500/30 transition-colors inline-flex items-center gap-1"
                      >
                        <span>Open Admin</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Configure/Register Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-black text-white">
                  {editingCode ? `Configure ${formStateName} Gateway` : 'Onboard New State Gateway'}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Set the data plane reverse proxy URL and active status
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveState} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  State Code (2-letter ISO)
                </label>
                <input
                  type="text"
                  maxLength={3}
                  value={formStateCode}
                  onChange={(e) => setFormStateCode(e.target.value.toUpperCase())}
                  disabled={Boolean(editingCode)}
                  required
                  placeholder="e.g. MH or KA"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono uppercase focus:outline-none focus:border-purple-500 disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  State Name
                </label>
                <input
                  type="text"
                  value={formStateName}
                  onChange={(e) => setFormStateName(e.target.value)}
                  required
                  placeholder="e.g. Maharashtra"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Data Plane Gateway URL
                </label>
                <input
                  type="url"
                  value={formServiceUrl}
                  onChange={(e) => setFormServiceUrl(e.target.value)}
                  placeholder="http://localhost:4002"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-purple-500"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Central Control Plane will reverse-proxy `/api/v1/{formStateCode.toLowerCase() || 'state'}/*` to this service.
                </p>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800">
                <input
                  type="checkbox"
                  id="isActiveToggle"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 bg-slate-900 border-slate-700 cursor-pointer"
                />
                <label htmlFor="isActiveToggle" className="text-xs text-white cursor-pointer select-none">
                  <span className="font-bold">Active in Production Routing</span>
                  <p className="text-[10px] text-slate-400">
                    When enabled, students in this state can post listings, verify college IDs, and trade.
                  </p>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold transition-colors cursor-pointer flex items-center gap-2 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{submitting ? 'Saving Gateway...' : 'Save Configuration'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
