'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { adminApi } from '@/lib/admin-api';
import AdminHeader from '@/components/layout/AdminHeader';
import AdminSidebar from '@/components/layout/AdminSidebar';

export default function StateAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, isSuperAdmin, isStateAdmin } = useAdminAuth();
  const router = useRouter();
  const params = useParams();
  const stateCode = (params?.state as string)?.toUpperCase() || 'OD';

  const [pendingCounts, setPendingCounts] = useState({
    listings: 0,
    verifications: 0,
    reports: 0,
  });

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.replace('/login');
      } else if (!isSuperAdmin && !isStateAdmin) {
        router.replace('/login');
      }
    }
  }, [user, isLoading, isSuperAdmin, isStateAdmin, router]);

  useEffect(() => {
    if (user) {
      // Fetch badge counts
      Promise.all([
        adminApi.getStatePendingListings(stateCode).catch(() => []),
        adminApi.getStatePendingVerifications(stateCode).catch(() => []),
        adminApi.getStateReports(stateCode, 'PENDING').catch(() => []),
      ]).then(([listings, verifs, reports]) => {
        setPendingCounts({
          listings: Array.isArray(listings) ? listings.length : 0,
          verifications: Array.isArray(verifs) ? verifs.length : 0,
          reports: Array.isArray(reports) ? reports.length : 0,
        });
      });
    }
  }, [user, stateCode]);

  if (isLoading || !user || (!isSuperAdmin && !isStateAdmin)) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-xs text-emerald-400 font-mono">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span>Verifying State Sovereign Node Security Token...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col text-slate-100">
      <AdminHeader />
      <div className="flex-1 flex overflow-hidden">
        <AdminSidebar pendingCounts={pendingCounts} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
