'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAdminAuth } from '@/context/AdminAuthContext';
import {
  LayoutDashboard,
  Activity,
  Globe2,
  Users,
  ShieldAlert,
  BarChart3,
  Building2,
  Layers,
  ShieldCheck,
  AlertTriangle,
  MapPin,
  PackageCheck,
  ArrowLeft,
  ChevronRight,
  Shield,
  Sparkles,
  IndianRupee,
  Crown,
  AlertOctagon,
} from 'lucide-react';

interface AdminSidebarProps {
  pendingCounts?: {
    listings?: number;
    verifications?: number;
    reports?: number;
  };
}

interface NavItem {
  href: string;
  label: string;
  icon: any;
  exact?: boolean;
  badge?: number;
  badgeColor?: string;
}

export default function AdminSidebar({ pendingCounts = { listings: 3, verifications: 2, reports: 2 } }: AdminSidebarProps) {
  const pathname = usePathname();
  const { user, isSuperAdmin, selectedState } = useAdminAuth();

  const isStateMode = pathname.startsWith('/state-admin');
  const activeStateCode = isStateMode
    ? pathname.split('/')[2]?.toUpperCase() || selectedState || 'OD'
    : selectedState || 'OD';

  const superAdminLinks: NavItem[] = [
    { href: '/super-admin', label: 'Executive Overview', icon: LayoutDashboard },
    { href: '/super-admin/platform-fee', label: 'Platform Fee Management', icon: IndianRupee },
    { href: '/super-admin/membership', label: 'Membership Management', icon: Crown },
    { href: '/super-admin/fines', label: 'Fine Management', icon: AlertOctagon },
    { href: '/super-admin/health', label: 'Node Fleet Health', icon: Activity },
    { href: '/super-admin/states', label: 'State Registry & Gateways', icon: Globe2 },
    { href: '/super-admin/users', label: 'Global User Governance', icon: Users },
    { href: '/super-admin/audits', label: 'Security & Audit Logs', icon: ShieldAlert },
    { href: '/super-admin/analytics', label: 'Platform Analytics', icon: BarChart3 },
  ];

  const stateAdminLinks: NavItem[] = [
    {
      href: `/state-admin/${activeStateCode.toLowerCase()}`,
      label: 'State Command Center',
      icon: Building2,
      exact: true,
    },
    {
      href: `/state-admin/${activeStateCode.toLowerCase()}/moderation`,
      label: 'Listings Moderation',
      icon: Layers,
      badge: pendingCounts.listings,
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    },
    {
      href: `/state-admin/${activeStateCode.toLowerCase()}/verifications`,
      label: 'Student ID Verification',
      icon: ShieldCheck,
      badge: pendingCounts.verifications,
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    },
    {
      href: `/state-admin/${activeStateCode.toLowerCase()}/reports`,
      label: 'Safety & Abuse Reports',
      icon: AlertTriangle,
      badge: pendingCounts.reports,
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    },
    {
      href: `/state-admin/${activeStateCode.toLowerCase()}/districts`,
      label: 'Districts & Campuses',
      icon: MapPin,
    },
    {
      href: `/state-admin/${activeStateCode.toLowerCase()}/orders`,
      label: 'Campus Orders',
      icon: PackageCheck,
    },
  ];

  const currentLinks = isStateMode ? stateAdminLinks : superAdminLinks;

  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-950 flex flex-col shrink-0 min-h-[calc(100vh-4rem)]">
      {/* Scope Banner */}
      <div className="p-4 border-b border-slate-800/80">
        <div
          className={`p-3 rounded-2xl border transition-all ${
            isStateMode
              ? 'bg-emerald-950/30 border-emerald-800/50 text-emerald-300'
              : 'bg-purple-950/30 border-purple-800/50 text-purple-300'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono uppercase tracking-widest font-black text-slate-400">
              {isStateMode ? 'State Data Plane' : 'Global Control Plane'}
            </span>
            <span
              className={`w-2 h-2 rounded-full ${
                isStateMode ? 'bg-emerald-400 animate-pulse' : 'bg-purple-400 animate-pulse'
              }`}
            />
          </div>
          <p className="font-black text-sm text-white tracking-tight">
            {isStateMode ? `${activeStateCode} — Odisha State Admin` : 'Central Super Admin'}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">
            {isStateMode ? 'Marketplace Moderation & Campus KYC' : 'Port 4000 • Global Infrastructure'}
          </p>
        </div>
      </div>

      {/* Nav Section */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <div className="px-3 py-1.5 text-[10px] uppercase font-bold tracking-wider text-slate-500 font-mono">
          {isStateMode ? `${activeStateCode} Operations` : 'Control Plane Modules'}
        </div>

        {currentLinks.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || (item.href !== '/super-admin' && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                isActive
                  ? isStateMode
                    ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 shadow-md shadow-emerald-950/50'
                    : 'bg-purple-600/20 text-purple-300 border border-purple-500/30 shadow-md shadow-purple-950/50'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 transition-colors shrink-0 ${
                    isActive
                      ? isStateMode
                        ? 'text-emerald-400'
                        : 'text-purple-400'
                      : 'text-slate-400 group-hover:text-white'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    item.badgeColor || 'bg-slate-800 text-slate-300 border-slate-700'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Cross-Plane Jump Box */}
      <div className="p-3 border-t border-slate-800/80">
        {isStateMode ? (
          isSuperAdmin ? (
            <Link
              href="/super-admin"
              className="flex items-center justify-between p-3 rounded-xl bg-purple-950/40 hover:bg-purple-900/50 border border-purple-800/60 text-purple-200 text-xs font-bold transition-all group"
            >
              <div className="flex items-center gap-2">
                <ArrowLeft className="w-3.5 h-3.5 text-purple-400 group-hover:-translate-x-0.5 transition-transform" />
                <span>Return to Super Admin HQ</span>
              </div>
              <ShieldAlert className="w-4 h-4 text-purple-400" />
            </Link>
          ) : (
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-400">
              <span className="font-semibold text-slate-300">State Admin Clearance</span>
              <p className="mt-0.5 text-[10px]">Scoped strictly to {activeStateCode} data partition.</p>
            </div>
          )
        ) : (
          <Link
            href="/state-admin/odisha"
            className="flex items-center justify-between p-3 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-800/60 text-emerald-200 text-xs font-bold transition-all group"
          >
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-400" />
              <span>Drill Into Odisha Portal</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-emerald-400 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        )}
      </div>
    </aside>
  );
}
