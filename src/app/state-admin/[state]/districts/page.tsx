'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { adminApi } from '@/lib/admin-api';
import { useToast } from '@/context/ToastContext';
import {
  MapPin,
  Building2,
  Search,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  GraduationCap,
  Users,
} from 'lucide-react';

export default function StateDistrictsPage() {
  const params = useParams();
  const stateCode = (params?.state as string)?.toUpperCase() || 'OD';
  const { error } = useToast();

  const [districts, setDistricts] = useState<string[]>([]);
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Khordha');
  const [loading, setLoading] = useState(true);
  const [searchDistrict, setSearchDistrict] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [distRes, instRes] = await Promise.all([
          adminApi.getDistricts(stateCode).catch(() => []),
          adminApi.getInstitutions(stateCode).catch(() => []),
        ]);

        const distList = Array.isArray(distRes) ? distRes : [];
        setDistricts(distList);
        setInstitutions(Array.isArray(instRes) ? instRes : []);

        if (distList.length > 0 && !distList.includes(selectedDistrict)) {
          setSelectedDistrict(distList[0]);
        }
      } catch (err: any) {
        error('Failed to load districts', err?.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [stateCode]);

  const filteredDistricts = districts.filter((d) =>
    d.toLowerCase().includes(searchDistrict.toLowerCase())
  );

  const districtInstitutions = institutions.filter(
    (inst) => (inst.district || '').toLowerCase() === selectedDistrict.toLowerCase()
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <MapPin className="w-6 h-6 text-emerald-400" />
            <span>Districts & Campus Registry</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Geographic directory of all 30 districts and recognized colleges/universities in {stateCode}.
          </p>
        </div>

        <div className="px-3.5 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 text-xs font-mono font-bold self-start sm:self-auto">
          {districts.length} Districts Configured
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* District Selector List */}
        <div className="rounded-3xl bg-slate-900/70 border border-slate-800 p-4 space-y-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search district..."
              value={searchDistrict}
              onChange={(e) => setSearchDistrict(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="max-h-[600px] overflow-y-auto space-y-1 pr-1">
            {filteredDistricts.map((d) => {
              const isSelected = d.toLowerCase() === selectedDistrict.toLowerCase();
              const campusCount = institutions.filter(
                (i) => (i.district || '').toLowerCase() === d.toLowerCase()
              ).length;

              return (
                <button
                  key={d}
                  onClick={() => setSelectedDistrict(d)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <MapPin className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-emerald-400'}`} />
                    <span>{d}</span>
                  </div>
                  {campusCount > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-mono ${
                        isSelected ? 'bg-emerald-700 text-white' : 'bg-slate-950 text-emerald-400 border border-slate-800'
                      }`}
                    >
                      {campusCount} {campusCount === 1 ? 'Campus' : 'Campuses'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected District Details & Campus Directory */}
        <div className="md:col-span-2 space-y-4">
          <div className="p-6 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase font-bold text-slate-500">Selected District</span>
                <h2 className="text-xl font-black text-white mt-0.5">{selectedDistrict} District</h2>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {districtInstitutions.length} Institutions Registered
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Students belonging to verified campuses in {selectedDistrict} can trade with peers safely inside hostel zones and department buildings.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-mono uppercase font-bold text-slate-400 tracking-wider">
              Institutes & Colleges in {selectedDistrict}:
            </h3>

            {districtInstitutions.length === 0 ? (
              <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center text-xs text-slate-400">
                <Building2 className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                No specific campus profiles registered under {selectedDistrict} yet. General district marketplace is active.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {districtInstitutions.map((inst) => (
                  <div
                    key={inst.id}
                    className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all space-y-2"
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                        <GraduationCap className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-white text-xs truncate">{inst.name}</h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">Code: {inst.shortCode || inst.code || 'UNIV'}</p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Status: Verified Campus</span>
                      <span className="text-emerald-400 font-semibold">Active</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
