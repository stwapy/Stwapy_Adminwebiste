'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: string;
  trendPositive?: boolean;
  icon: LucideIcon;
  variant?: 'purple' | 'emerald' | 'amber' | 'cyan' | 'rose' | 'indigo';
  accent?: 'purple' | 'emerald' | 'amber' | 'cyan' | 'rose' | 'indigo' | string;
}

export default function StatsCard({
  title,
  value,
  subtitle,
  trend,
  trendPositive,
  icon: Icon,
  variant,
  accent,
}: StatsCardProps) {
  const variantStyles = {
    purple: {
      border: 'border-purple-800/40 hover:border-purple-700/60',
      glow: 'shadow-purple-950/30',
      iconBg: 'bg-purple-900/30 text-purple-400 border border-purple-800/50',
      valColor: 'text-white',
    },
    indigo: {
      border: 'border-indigo-800/40 hover:border-indigo-700/60',
      glow: 'shadow-indigo-950/30',
      iconBg: 'bg-indigo-900/30 text-indigo-400 border border-indigo-800/50',
      valColor: 'text-white',
    },
    emerald: {
      border: 'border-emerald-800/40 hover:border-emerald-700/60',
      glow: 'shadow-emerald-950/30',
      iconBg: 'bg-emerald-900/30 text-emerald-400 border border-emerald-800/50',
      valColor: 'text-white',
    },
    amber: {
      border: 'border-amber-800/40 hover:border-amber-700/60',
      glow: 'shadow-amber-950/30',
      iconBg: 'bg-amber-900/30 text-amber-400 border border-amber-800/50',
      valColor: 'text-white',
    },
    cyan: {
      border: 'border-cyan-800/40 hover:border-cyan-700/60',
      glow: 'shadow-cyan-950/30',
      iconBg: 'bg-cyan-900/30 text-cyan-400 border border-cyan-800/50',
      valColor: 'text-white',
    },
    rose: {
      border: 'border-rose-800/40 hover:border-rose-700/60',
      glow: 'shadow-rose-950/30',
      iconBg: 'bg-rose-900/30 text-rose-400 border border-rose-800/50',
      valColor: 'text-white',
    },
  };

  const selectedKey = (accent || variant || 'purple') as keyof typeof variantStyles;
  const style = variantStyles[selectedKey] || variantStyles.purple;

  return (
    <div
      className={`p-5 rounded-3xl bg-slate-900/80 backdrop-blur-xl border ${style.border} shadow-xl ${style.glow} transition-all duration-200 hover:-translate-y-0.5`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{title}</p>
          <div className="flex items-baseline gap-2">
            <h3 className={`text-2xl font-black tracking-tight ${style.valColor}`}>{value}</h3>
            {trend && (
              <span
                className={`text-[11px] font-bold ${
                  trendPositive ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {trend}
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
        </div>

        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${style.iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
