'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { adminStore, AdminAccount } from '@/lib/admin-store';

interface AdminAuthContextType {
  user: AdminAccount | null;
  isLoading: boolean;
  isSuperAdmin: boolean;
  isStateAdmin: boolean;
  selectedState: string;
  setSelectedState: (state: string) => void;
  hasPermission: (permission: string) => boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  refreshUser: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminAccount | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedState, setSelectedState] = useState<string>('OD');
  const router = useRouter();

  useEffect(() => {
    // Read session from local storage store
    const session = adminStore.getCurrentSession();
    if (session) {
      setUser(session);
      if (session.primaryState) {
        setSelectedState(session.primaryState);
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const res = adminStore.login(username, password);
    if (res.success && res.account) {
      setUser(res.account);
      if (res.account.primaryState) {
        setSelectedState(res.account.primaryState);
      }
      return { success: true };
    }
    return { success: false, error: res.error || 'Authentication failed' };
  };

  const logout = () => {
    adminStore.logout();
    setUser(null);
  };

  const refreshUser = () => {
    const session = adminStore.getCurrentSession();
    setUser(session);
  };

  const isSuperAdmin = user?.role === 'SUPER_ADMIN' || user?.username === 'Indrajit308';
  const isStateAdmin = Boolean(user && user.role !== 'SUPER_ADMIN');

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;
    if (user.role === 'SUPER_ADMIN' || user.username === 'Indrajit308') return true;
    return user.permissions.includes(permission as any);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        isLoading,
        isSuperAdmin,
        isStateAdmin,
        selectedState,
        setSelectedState,
        hasPermission,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
}
