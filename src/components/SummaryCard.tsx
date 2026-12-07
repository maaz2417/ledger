import { Wallet, ArrowUpRight, ArrowDownRight, Gauge } from 'lucide-react';
import { formatPKR } from '../utils/format';

interface SummaryCardsProps {
  totalBalancePaisa: number;
  monthlyIncomePaisa: number;
  monthlyExpensePaisa: number;
  monthlyLimitPaisa: number;
}

export function SummaryCards({
  totalBalancePaisa,
  monthlyIncomePaisa,
  monthlyExpensePaisa,
  monthlyLimitPaisa,
}: SummaryCardsProps) {
  const remainingLimitPaisa = monthlyLimitPaisa - monthlyExpensePaisa;
  const limitPercentage =
    monthlyLimitPaisa > 0 ? Math.min(Math.round((monthlyExpensePaisa / monthlyLimitPaisa) * 100), 100) : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* 1. Total Available Balance */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-zinc-400">Total Balance</span>
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
            <Wallet className="w-4 h-4 text-blue-400" />
          </div>
        </div>
        <p className="text-2xl font-semibold text-zinc-100 tracking-tight">
          {formatPKR(totalBalancePaisa)}
        </p>
        <p className="text-xs text-zinc-500 mt-1.5">Across all accounts</p>
      </div>

      {/* 2. Monthly Income */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-zinc-400">Monthly Income</span>
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
          </div>
        </div>
        <p className="text-2xl font-semibold text-emerald-400 tracking-tight">
          +{formatPKR(monthlyIncomePaisa)}
        </p>
        <p className="text-xs text-zinc-500 mt-1.5">December 2026</p>
      </div>

      {/* 3. Monthly Expenses */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-zinc-400">Monthly Expenses</span>
          <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center">
            <ArrowDownRight className="w-4 h-4 text-rose-400" />
          </div>
        </div>
        <p className="text-2xl font-semibold text-rose-400 tracking-tight">
          -{formatPKR(monthlyExpensePaisa)}
        </p>
        <p className="text-xs text-zinc-500 mt-1.5">December 2026</p>
      </div>

      {/* 4. Monthly Spending Limit */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-zinc-400">Monthly Limit</span>
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
            <Gauge className="w-4 h-4 text-amber-400" />
          </div>
        </div>
        <p className="text-2xl font-semibold text-zinc-100 tracking-tight">
          {formatPKR(Math.max(remainingLimitPaisa, 0))}
          <span className="text-xs font-normal text-zinc-500 ml-1.5">left</span>
        </p>

        {/* Progress Bar */}
        <div className="w-full bg-zinc-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              limitPercentage >= 85 ? 'bg-rose-500' : 'bg-blue-500'
            }`}
            style={{ width: `${limitPercentage}%` }}
          />
        </div>
        <p className="text-xs text-zinc-500 mt-1.5">
          {limitPercentage}% of {formatPKR(monthlyLimitPaisa)} limit used
        </p>
      </div>
    </div>
  );
}