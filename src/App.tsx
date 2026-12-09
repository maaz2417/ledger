import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Sidebar, type NavTab } from './components/Sidebar';
import { SummaryCards } from './components/SummaryCard';
import { RecentTransactions } from './components/RecentTransactions';
import { AccountsList } from './components/AccountsList';
import { db, initializeDatabase } from './db/database';

function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');

  // Seed default accounts and budget on first launch
  useEffect(() => {
    initializeDatabase();
  }, []);

  // Live reactive queries from IndexedDB
  const accounts = useLiveQuery(() => db.accounts.toArray(), []) ?? [];
  const transactions = useLiveQuery(() => db.transactions.toArray(), []) ?? [];
  const currentBudget = useLiveQuery(() => db.budgets.get('2026-12'), []);

  // Calculate live totals
  const openingTotalPaisa = accounts.reduce((sum, acc) => sum + acc.openingBalancePaisa, 0);

  const totalIncomePaisa = transactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amountPaisa, 0);

  const totalExpensePaisa = transactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amountPaisa, 0);

  const totalBalancePaisa = openingTotalPaisa + totalIncomePaisa - totalExpensePaisa;

  // Filter current month (December 2026) for monthly cards
  const monthlyTransactions = transactions.filter((tx) => tx.date.startsWith('2026-12'));

  const monthlyIncomePaisa = monthlyTransactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amountPaisa, 0);

  const monthlyExpensePaisa = monthlyTransactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amountPaisa, 0);

  const monthlyLimitPaisa = currentBudget?.overallLimitPaisa ?? 2500000;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col lg:flex-row">
      {/* Left Navigation Sidebar */}
      <Sidebar activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Main Content Area */}
      <main className="flex-1 p-5 sm:p-8 max-w-7xl mx-auto w-full">
        {activeTab === 'overview' ? (
          <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">Overview</h1>
                <p className="text-sm text-zinc-400">December 2026 financial snapshot</p>
              </div>
              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 self-start sm:self-auto">
                IndexedDB Connected
              </span>
            </div>

            {/* Top 4 Summary Cards */}
            <SummaryCards
              totalBalancePaisa={totalBalancePaisa}
              monthlyIncomePaisa={monthlyIncomePaisa}
              monthlyExpensePaisa={monthlyExpensePaisa}
              monthlyLimitPaisa={monthlyLimitPaisa}
            />

            {/* Lower Grid: Recent Transactions (2 cols) + Accounts (1 col) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <RecentTransactions
                  transactions={transactions}
                  accounts={accounts}
                  onViewAll={() => setActiveTab('transactions')}
                />
              </div>
              <div>
                <AccountsList accounts={accounts} transactions={transactions} />
              </div>
            </div>
          </div>
        ) : (
          /* Placeholder for upcoming Milestone screens */
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center max-w-md mx-auto mt-12">
            <h2 className="text-lg font-semibold text-zinc-100 capitalize mb-2">
              {activeTab} Module
            </h2>
            <p className="text-sm text-zinc-400 mb-4">
              Coming right up in the next step!
            </p>
            <button
              onClick={() => setActiveTab('overview')}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white transition-colors"
            >
              Back to Overview
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;