import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import type { Account, Transaction } from '../types/finance';
import { formatDate, formatPKR } from '../utils/format';

interface RecentTransactionsProps {
  transactions: Transaction[];
  accounts: Account[];
  onViewAll: () => void;
}

export function RecentTransactions({
  transactions,
  accounts,
  onViewAll,
}: RecentTransactionsProps) {
  const getAccountName = (accountId: string) => {
    return accounts.find((acc) => acc.id === accountId)?.name ?? 'Unknown';
  };

  // Show the 5 most recent transactions
  const recent = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-100">Recent Transactions</h2>
          <p className="text-xs text-zinc-500">Latest financial activity</p>
        </div>
        <button
          onClick={onViewAll}
          className="text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
        >
          View all
        </button>
      </div>

      <div className="divide-y divide-zinc-800/80">
        {recent.map((tx) => {
          const isIncome = tx.type === 'income';

          return (
            <div
              key={tx.id}
              className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    isIncome ? 'bg-emerald-500/10' : 'bg-rose-500/10'
                  }`}
                >
                  {isIncome ? (
                    <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <ArrowDownRight className="w-4 h-4 text-rose-400" />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-medium text-zinc-100 truncate">{tx.title}</p>
                  <div className="flex items-center gap-2 text-xs text-zinc-500 mt-0.5">
                    <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300">
                      {tx.category}
                    </span>
                    <span>•</span>
                    <span>{getAccountName(tx.accountId)}</span>
                    <span>•</span>
                    <span>{formatDate(tx.date)}</span>
                  </div>
                </div>
              </div>

              <span
                className={`text-sm font-semibold shrink-0 ${
                  isIncome ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {isIncome ? '+' : '-'}
                {formatPKR(tx.amountPaisa)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}