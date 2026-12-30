import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus } from 'lucide-react';
import { Sidebar, type NavTab } from './components/Sidebar';
import { SummaryCards } from './components/SummaryCards';
import { RecentTransactions } from './components/RecentTransactions';
import { AccountsList } from './components/AccountsList';
import { TransactionModal } from './components/TransactionModal';
import { TransactionsPage } from './components/TransactionsPage';
import { AccountsPage } from './components/AccountsPage';
import { BudgetsPage } from './components/BudgetsPage';
import { AnalyticsPage } from './components/AnalyticsPage';
import { db, initializeDatabase } from './db/database';
import type { Transaction } from './types/finance';

function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  useEffect(() => {
    initializeDatabase();
  }, []);

  const accounts = useLiveQuery(() => db.accounts.toArray(), []) ?? [];
  const transactions = useLiveQuery(() => db.transactions.toArray(), []) ?? [];
  const transfers = useLiveQuery(() => db.transfers.toArray(), []) ?? [];
  const currentBudget = useLiveQuery(() => db.budgets.get('2026-12'), []);
  const categoryBudgets =
    useLiveQuery(() => db.categoryBudgets.where('month').equals('2026-12').toArray(), []) ?? [];

  const openingTotalPaisa = accounts.reduce((sum, acc) => sum + acc.openingBalancePaisa, 0);

  const totalIncomePaisa = transactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amountPaisa, 0);

  const totalExpensePaisa = transactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amountPaisa, 0);

  // Internal transfers cancel out across total net balance
  const totalBalancePaisa = openingTotalPaisa + totalIncomePaisa - totalExpensePaisa;

  const monthlyTransactions = transactions.filter((tx) => tx.date.startsWith('2026-12'));

  const monthlyIncomePaisa = monthlyTransactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amountPaisa, 0);

  const monthlyExpensePaisa = monthlyTransactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amountPaisa, 0);

  const monthlyLimitPaisa = currentBudget?.overallLimitPaisa ?? 2500000;

  const openAddModal = () => {
    setEditingTransaction(null);
    setIsModalOpen(true);
  };

  const openEditModal = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col lg:flex-row">
      <Sidebar activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="flex-1 p-5 sm:p-8 max-w-7xl mx-auto w-full">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">Overview</h1>
                <p className="text-sm text-zinc-400">December 2026 financial snapshot</p>
              </div>
              <button
                onClick={openAddModal}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white transition-colors self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Add Transaction</span>
              </button>
            </div>

            <SummaryCards
              totalBalancePaisa={totalBalancePaisa}
              monthlyIncomePaisa={monthlyIncomePaisa}
              monthlyExpensePaisa={monthlyExpensePaisa}
              monthlyLimitPaisa={monthlyLimitPaisa}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <RecentTransactions
                  transactions={transactions}
                  accounts={accounts}
                  onViewAll={() => setActiveTab('transactions')}
                />
              </div>
              <div>
                <AccountsList
                  accounts={accounts}
                  transactions={transactions}
                  transfers={transfers}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'transactions' && (
          <TransactionsPage
            transactions={transactions}
            accounts={accounts}
            onAddNew={openAddModal}
            onEdit={openEditModal}
          />
        )}

        {activeTab === 'accounts' && (
          <AccountsPage
            accounts={accounts}
            transactions={transactions}
            transfers={transfers}
          />
        )}

        {activeTab === 'budgets' && (
          <BudgetsPage
            month="2026-12"
            overallBudget={currentBudget}
            categoryBudgets={categoryBudgets}
            transactions={transactions}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsPage
            month="2026-12"
            transactions={transactions}
            accounts={accounts}
            overallBudget={currentBudget}
            categoryBudgets={categoryBudgets}
          />
        )}

        {activeTab !== 'overview' &&
          activeTab !== 'transactions' &&
          activeTab !== 'accounts' &&
          activeTab !== 'budgets' &&
          activeTab !== 'analytics' && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center max-w-md mx-auto mt-12">
              <h2 className="text-lg font-semibold text-zinc-100 capitalize mb-2">
                {activeTab} Module
              </h2>
              <p className="text-sm text-zinc-400 mb-4">
                Scheduled for upcoming milestones.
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

      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        accounts={accounts}
        editingTransaction={editingTransaction}
      />
    </div>
  );
}

export default App;