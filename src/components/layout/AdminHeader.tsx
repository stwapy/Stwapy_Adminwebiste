'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAdminAuth } from '@/context/AdminAuthContext';
import StateSwitcher from './StateSwitcher';
import {
  Shield,
  Activity,
  Clock,
  ExternalLink,
  LogOut,
  Bell,
  Sparkles,
  Server,
  ChevronDown,
} from 'lucide-react';

export default function AdminHeader() {
  const { user, isSuperAdmin, logout } = useAdminAuth();
  const [timeStr, setTimeStr] = useState<string>('');
  const [userDropdown, setUserDropdown] = useState(false);

  // Live IST Clock (Asia/Kolkata)
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-40 px-4 sm:px-6 flex items-center justify-between">
      {/* Left: Brand & State Switcher */}
      <div className="flex items-center gap-4 sm:gap-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-emerald-500 flex items-center justify-center shadow-lg shadow-purple-900/30 group-hover:scale-105 transition-transform">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-black text-sm tracking-tight text-white font-mono">STWAPY</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-purple-900/60 text-purple-300 font-bold border border-purple-700/50">
                ADMIN
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium tracking-wide">
              Control & Data Plane
            </span>
          </div>
        </Link>

        <div className="hidden md:block h-6 w-px bg-slate-800" />

        {/* State Switcher */}
        <StateSwitcher />
      </div>

      {/* Right: Telemetry, IST Clock, Public Site link & User Menu */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Live IST Clock */}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 text-xs font-mono">
          <Clock className="w-3.5 h-3.5 text-indigo-400" />
          <span>{timeStr || 'IST --:--:--'}</span>
          <span className="text-[10px] text-slate-400">IST</span>
        </div>

        {/* Microservices Node Status */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-semibold text-slate-300">Central:4000</span>
          </div>
          <span className="text-slate-600">•</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-semibold text-slate-300">Odisha:4001</span>
          </div>
        </div>

        {/* Public Marketplace Link */}
        <a
          href="http://localhost:3000"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800 transition-colors"
        >
          <span>Marketplace</span>
          <ExternalLink className="w-3 h-3 text-slate-400" />
        </a>

        {/* User Menu */}
        {user ? (
          <div className="relative">
            <button
              onClick={() => setUserDropdown(!userDropdown)}
              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-all cursor-pointer"
            >
              <div
                className={`w-8 h-8 rounded-xl font-bold text-xs flex items-center justify-center text-white shadow-md ${
                  isSuperAdmin
                    ? 'bg-gradient-to-tr from-purple-600 to-indigo-600'
                    : 'bg-gradient-to-tr from-emerald-600 to-teal-600'
                }`}
              >
                {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'A'}
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-xs font-bold text-white line-clamp-1 max-w-[120px]">
                  {user.fullName}
                </span>
                <span className="text-[10px] text-purple-400 font-mono">
                  {user.role}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {userDropdown && (
              <div
                onMouseLeave={() => setUserDropdown(false)}
                className="absolute right-0 mt-2 w-64 bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
              >
                <div className="px-3 py-2 border-b border-slate-800">
                  <p className="text-xs font-bold text-white truncate">{user.fullName}</p>
                  <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        isSuperAdmin
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}
                    >
                      {user.role}
                    </span>
                    <span className="text-[10px] text-slate-400">State: {user.primaryState}</span>
                  </div>
                </div>

                <div className="py-1">
                  <a
                    href="http://localhost:3000"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 px-3 py-2 text-xs text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-xl transition-colors"
                  >
                    <ExternalLink className="w-4 h-4 text-slate-400" />
                    <span>View Student Marketplace (Port 3000)</span>
                  </a>

                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-950/40 rounded-xl transition-colors cursor-pointer mt-1"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <Link
            href="/login"
            className="px-4 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white transition-colors"
          >
            Sign In
          </Link>
        )}
      </div>
    </header>
  );
}
