'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { ALL_INDIAN_STATES } from '@/lib/constants';
import { Globe2, ChevronDown, Check, Plus, ExternalLink, ShieldAlert, Sparkles } from 'lucide-react';

export default function StateSwitcher() {
  const { user, isSuperAdmin, selectedState, setSelectedState } = useAdminAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isGlobalView = pathname.startsWith('/super-admin') || selectedState === 'GLOBAL';
  const currentStateObj = ALL_INDIAN_STATES.find(
    (s) => s.code.toLowerCase() === selectedState.toLowerCase() || s.name.toLowerCase() === selectedState.toLowerCase()
  );

  const handleSelect = (code: string) => {
    setIsOpen(false);
    setSelectedState(code);
    if (code === 'GLOBAL') {
      router.push('/super-admin');
    } else {
      router.push(`/state-admin/${code.toLowerCase()}`);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
          isGlobalView
            ? 'bg-purple-950/40 border-purple-800/60 text-purple-200 hover:bg-purple-900/50'
            : 'bg-emerald-950/40 border-emerald-800/60 text-emerald-200 hover:bg-emerald-900/50'
        }`}
      >
        <div className="flex items-center gap-1.5">
          {isGlobalView ? (
            <div className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
          ) : (
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          )}
          <Globe2 className="w-3.5 h-3.5 text-slate-400" />
        </div>

        <div className="flex flex-col text-left">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Scope</span>
          <span className="font-bold text-white">
            {isGlobalView ? 'Global Control Plane' : `${currentStateObj?.name || selectedState} Data Plane`}
          </span>
        </div>

        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 ml-1 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-2 w-72 bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="px-3 py-2 border-b border-slate-800/80 mb-1">
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Jurisdiction & Data Plane</p>
            <p className="text-xs text-slate-300">Switch operational context</p>
          </div>

          {/* Global Super Admin Option */}
          {isSuperAdmin && (
            <button
              onClick={() => handleSelect('GLOBAL')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                isGlobalView ? 'bg-purple-600/20 text-purple-200 border border-purple-500/30' : 'text-slate-300 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="w-4 h-4 text-purple-400" />
                <div className="text-left">
                  <p className="font-bold">Central Control Plane</p>
                  <p className="text-[10px] text-slate-400 font-normal">All 28 States & 8 UTs (Port 4000)</p>
                </div>
              </div>
              {isGlobalView && <Check className="w-4 h-4 text-purple-400" />}
            </button>
          )}

          <div className="my-1.5 border-t border-slate-800/80" />

          <div className="px-3 py-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">State Data Planes</span>
          </div>

          <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
            {ALL_INDIAN_STATES.map((st) => {
              const isSelected = !isGlobalView && selectedState.toUpperCase() === st.code;
              return (
                <button
                  key={st.code}
                  onClick={() => handleSelect(st.code)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-600/20 text-emerald-200 border border-emerald-500/30 font-bold'
                      : 'text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                      {st.code}
                    </span>
                    <div className="text-left">
                      <p className="font-medium text-white">{st.name}</p>
                      <p className="text-[10px] text-slate-400">{st.capital} • {st.districtsCount} Districts</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {st.isActive ? (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        ONLINE
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-slate-800 text-slate-400">
                        OFFLINE
                      </span>
                    )}
                    {isSelected && <Check className="w-4 h-4 text-emerald-400" />}
                  </div>
                </button>
              );
            })}
          </div>

          {isSuperAdmin && (
            <div className="mt-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => {
                  setIsOpen(false);
                  router.push('/super-admin/states');
                }}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-purple-300 bg-purple-950/40 hover:bg-purple-900/60 border border-purple-800/50 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Onboard / Configure State Gateways</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
