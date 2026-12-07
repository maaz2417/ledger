import { useState } from 'react';
import { Sidebar, type NavTab } from './components/Sidebar';
import { SummaryCards } from './components/SummaryCard';
import { RecentTransactions } from './components/RecentTransactions';
import { AccountsList } from './components/AccountsList';
import { mockAccounts, mockMonthlyBudget, mockTransactions } from './data/mockData';

function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');

  // Calculate totals dynamically from sample data
  const totalBalancePaisa = mockAccounts.reduce((sum, acc) => sum + acc.balancePaisa, 0);

  const monthlyIncomePaisa = mockTransactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amountPaisa, 0);

  const monthlyExpensePaisa = mockTransactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amountPaisa, 0);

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
                <p className="text-sm text-zinc-400">
                  Your December 2026 financial snapshot (Sample Data)
                </p>
              </div>
              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-900 border border-zinc-800 text-zinc-400 self-start sm:self-auto">
                Milestone 1 • UI Shell
              </span>
            </div>

            {/* Top 4 Summary Cards */}
            <SummaryCards
              totalBalancePaisa={totalBalancePaisa}
              monthlyIncomePaisa={monthlyIncomePaisa}
              monthlyExpensePaisa={monthlyExpensePaisa}
              monthlyLimitPaisa={mockMonthlyBudget.overallLimitPaisa}
            />

            {/* Lower Grid: Recent Transactions (2 cols) + Accounts (1 col) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <RecentTransactions
                  transactions={mockTransactions}
                  accounts={mockAccounts}
                  onViewAll={() => setActiveTab('transactions')}
                />
              </div>
              <div>
                <AccountsList accounts={mockAccounts} />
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
              This section is scheduled for upcoming milestones.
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