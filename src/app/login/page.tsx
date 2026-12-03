'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { useToast } from '@/context/ToastContext';
import {
  Shield,
  Lock,
  User,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Building,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';

export default function AdminLoginPage() {
  const { login, user } = useAdminAuth();
  const { success, error } = useToast();
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // If already logged in, redirect to dashboard
  React.useEffect(() => {
    if (user) {
      router.push('/');
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      error('Credentials Required', 'Please enter your administrator username and password.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await login(username.trim(), password);
      if (res.success) {
        success('Authentication Successful', `Welcome back, ${username}! Administrative session activated.`);
        router.push('/');
      } else {
        error('Login Failed', res.error || 'Invalid username or password.');
      }
    } catch (err: any) {
      error('Authentication Error', err?.message || 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillCredentials = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex flex-col justify-center items-center px-4 py-12 relative font-sans text-[#222222]">
      {/* Background Decorative Circles */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#5423A5]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#FF7900]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full space-y-6 relative z-10">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#5423A5] shadow-xl shadow-[#5423A5]/25 text-white">
            <ShieldCheck className="w-9 h-9 text-[#FF7900]" />
          </div>
          <div>
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl font-black tracking-tight text-[#222222] font-mono">STWAPY</span>
              <span className="px-2 py-0.5 rounded-full text-xs font-black bg-[#5423A5] text-white">
                ADMIN
              </span>
            </div>
            <p className="text-xs text-[#6B7280] font-medium mt-1">
              Enterprise Marketplace Control Center • Stwapy Technologies
            </p>
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-3xl border border-[#E5E7EB] p-8 shadow-xl space-y-6">
          <div className="border-b border-[#E5E7EB] pb-4">
            <h1 className="text-xl font-bold text-[#222222]">Sign In to Admin Portal</h1>
            <p className="text-xs text-[#6B7280] mt-1">
              Enter your credentials to manage verifications, reviews, collections, and role-based staff.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-2">
                Administrator Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#858585] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. Indrajit308"
                  required
                  autoFocus
                  className="w-full pl-10 pr-4 py-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-sm text-[#222222] placeholder:text-[#858585] focus:outline-none focus:border-[#5423A5] focus:bg-white focus:ring-2 focus:ring-[#5423A5]/20 transition-all font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-2">
                Security Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#858585] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-10 pr-10 py-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-sm text-[#222222] placeholder:text-[#858585] focus:outline-none focus:border-[#5423A5] focus:bg-white focus:ring-2 focus:ring-[#5423A5]/20 transition-all font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#858585] hover:text-[#222222] p-0.5"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 bg-[#5423A5] hover:bg-[#451B88] text-white font-bold rounded-xl text-sm shadow-lg shadow-[#5423A5]/25 flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-70 cursor-pointer"
            >
              {submitting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick-Fill Helper for Testing & Evaluation */}
          <div className="pt-2 border-t border-[#E5E7EB]">
            <p className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#FF7900]" />
              <span>1-Click Test Credentials</span>
            </p>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => fillCredentials('Indrajit308', 'Sonu@8018')}
                className="text-left p-2.5 rounded-xl border border-[#5423A5]/30 bg-[#F1EAFE]/50 hover:bg-[#F1EAFE] transition-all flex items-center justify-between group cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#5423A5]">Indrajit308 (Super Admin)</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#5423A5] text-white font-bold">
                      Full Access
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6B7280]">Pass: Sonu@8018 • Global Governance & Role Creator</p>
                </div>
                <KeyRound className="w-4 h-4 text-[#5423A5] group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => fillCredentials('priya_verifier', 'Priya@2026')}
                className="text-left p-2.5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F5F5F7] transition-all flex items-center justify-between group cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#222222]">priya_verifier</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-bold">
                      KYC Verifier
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6B7280]">Pass: Priya@2026 • Student Verification Desk</p>
                </div>
                <KeyRound className="w-4 h-4 text-[#858585] group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-center text-xs text-[#858585] flex items-center justify-center gap-2">
          <span>Stwapy Technologies Pvt LTD</span>
          <span>•</span>
          <Link href="http://localhost:3000" target="_blank" className="text-[#5423A5] font-semibold hover:underline">
            Visit Marketplace
          </Link>
        </div>
      </div>
    </div>
  );
}
