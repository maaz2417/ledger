import { Landmark, Smartphone, Banknote, PiggyBank } from 'lucide-react';
import type { Account, Transaction, Transfer } from '../types/finance';
import { formatPKR } from '../utils/format';
import { calculateAccountBalance } from '../utils/calculations';

interface AccountsListProps {
  accounts: Account[];
  transactions: Transaction[];
  transfers: Transfer[];
}

export function AccountsList({ accounts, transactions, transfers }: AccountsListProps) {
  const getAccountIcon = (type: Account['type']) => {
    switch (type) {
      case 'bank':
        return <Landmark className="w-4 h-4 text-blue-400" />;
      case 'wallet':
        return <Smartphone className="w-4 h-4 text-emerald-400" />;
      case 'savings':
        return <PiggyBank className="w-4 h-4 text-amber-400" />;
      default:
        return <Banknote className="w-4 h-4 text-zinc-300" />;
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-zinc-100">Accounts</h2>
        <p className="text-xs text-zinc-500">Balances by wallet & bank</p>
      </div>

      <div className="space-y-3">
        {accounts.map((account) => (
          <div
            key={account.id}
            className="flex items-center justify-between p-3 rounded-lg bg-zinc-950/60 border border-zinc-800/80"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                {getAccountIcon(account.type)}
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-200">{account.name}</p>
                <p className="text-xs text-zinc-500 capitalize">{account.type}</p>
              </div>
            </div>

            <span className="text-sm font-semibold text-zinc-100">
              {formatPKR(calculateAccountBalance(account, transactions, transfers))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}