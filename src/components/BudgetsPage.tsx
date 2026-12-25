import { useState } from 'react';
import { Gauge, Plus, Trash2, Check, AlertTriangle } from 'lucide-react';
import type { CategoryBudget, MonthlyBudget, Transaction } from '../types/finance';
import { EXPENSE_CATEGORIES } from '../data/categories';
import { formatPKR } from '../utils/format';
import { db } from '../db/database';

interface BudgetsPageProps {
  month: string; // e.g., "2026-12"
  overallBudget?: MonthlyBudget;
  categoryBudgets: CategoryBudget[];
  transactions: Transaction[];
}

export function BudgetsPage({
  month,
  overallBudget,
  categoryBudgets,
  transactions,
}: BudgetsPageProps) {
  const currentLimitPaisa = overallBudget?.overallLimitPaisa ?? 2500000;

  // Overall limit editing state
  const [overallRupees, setOverallRupees] = useState((currentLimitPaisa / 100).toString());
  const [savedNotice, setSavedNotice] = useState(false);

  // Add category budget form state
  const [selectedCategory, setSelectedCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [catLimitRupees, setCatLimitRupees] = useState('');

  // Filter expenses for the current month only
  const monthlyExpenses = transactions.filter(
    (tx) => tx.type === 'expense' && tx.date.startsWith(month)
  );

  const totalMonthlySpentPaisa = monthlyExpenses.reduce((sum, tx) => sum + tx.amountPaisa, 0);
  const overallRemainingPaisa = currentLimitPaisa - totalMonthlySpentPaisa;
  const overallPct =
    currentLimitPaisa > 0 ? Math.round((totalMonthlySpentPaisa / currentLimitPaisa) * 100) : 0;

  const getSpentForCategory = (category: string) =>
    monthlyExpenses
      .filter((tx) => tx.category === category)
      .reduce((sum, tx) => sum + tx.amountPaisa, 0);

  const handleSaveOverallLimit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(overallRupees);
    if (isNaN(parsed) || parsed <= 0) return;

    await db.budgets.put({
      month,
      overallLimitPaisa: Math.round(parsed * 100),
    });

    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleAddCategoryBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(catLimitRupees);
    if (isNaN(parsed) || parsed <= 0) return;

    await db.categoryBudgets.put({
      id: `${month}:${selectedCategory}`,
      month,
      category: selectedCategory,
      limitPaisa: Math.round(parsed * 100),
    });

    setCatLimitRupees('');
  };

  const handleDeleteCategoryBudget = async (id: string) => {
    await db.categoryBudgets.delete(id);
  };

  const getBarColor = (pct: number) => {
    if (pct >= 90) return 'bg-rose-500';
    if (pct >= 75) return 'bg-amber-500';
    return 'bg-blue-500';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">Budgets</h1>
        <p className="text-sm text-zinc-400">
          Set your overall monthly spending limit and category budgets for December 2026
        </p>
      </div>

      {/* Overall Monthly Spending Limit Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <Gauge className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-100">Overall Monthly Limit</h2>
              <p className="text-xs text-zinc-500">
                Spent {formatPKR(totalMonthlySpentPaisa)} of {formatPKR(currentLimitPaisa)}
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveOverallLimit} className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              step="1"
              value={overallRupees}
              onChange={(e) => setOverallRupees(e.target.value)}
              className="w-36 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white transition-colors inline-flex items-center gap-1.5"
            >
              {savedNotice ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Saved</span>
                </>
              ) : (
                <span>Update</span>
              )}
            </button>
          </form>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-zinc-800 h-2.5 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${getBarColor(overallPct)}`}
            style={{ width: `${Math.min(overallPct, 100)}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs mt-2.5">
          <span className="text-zinc-400">{overallPct}% used</span>
          <span className={overallRemainingPaisa < 0 ? 'text-rose-400 font-medium' : 'text-zinc-400'}>
            {overallRemainingPaisa >= 0
              ? `${formatPKR(overallRemainingPaisa)} remaining`
              : `Over limit by ${formatPKR(Math.abs(overallRemainingPaisa))}`}
          </span>
        </div>
      </div>

      {/* Add Category Budget Form */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Plus className="w-4 h-4 text-blue-400" />
          <h2 className="text-base font-semibold text-zinc-100">Set Category Budget</h2>
        </div>

        <form onSubmit={handleAddCategoryBudget} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-blue-500"
          >
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="1"
            step="1"
            placeholder="Monthly limit (Rs.)"
            value={catLimitRupees}
            onChange={(e) => setCatLimitRupees(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500"
          />

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm font-medium text-zinc-100 transition-colors"
          >
            Save Category Limit
          </button>
        </form>
      </div>

      {/* Category Budgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categoryBudgets.length === 0 ? (
          <div className="md:col-span-2 bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center">
            <p className="text-sm text-zinc-400">
              No category budgets set yet. Add one above (e.g., Food or Transport).
            </p>
          </div>
        ) : (
          categoryBudgets.map((cb) => {
            const spentPaisa = getSpentForCategory(cb.category);
            const remainingPaisa = cb.limitPaisa - spentPaisa;
            const pct = cb.limitPaisa > 0 ? Math.round((spentPaisa / cb.limitPaisa) * 100) : 0;

            return (
              <div key={cb.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-zinc-100">{cb.category}</h3>
                      {pct >= 90 && (
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {formatPKR(spentPaisa)} spent of {formatPKR(cb.limitPaisa)}
                    </p>
                  </div>

                  <button
                    onClick={() => handleDeleteCategoryBudget(cb.id)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-zinc-800"
                    title="Delete budget"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${getBarColor(pct)}`}
                    style={{ width: `${Math.min(pct, 100)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs mt-2">
                  <span className="text-zinc-400">{pct}%</span>
                  <span className={remainingPaisa < 0 ? 'text-rose-400 font-medium' : 'text-zinc-400'}>
                    {remainingPaisa >= 0
                      ? `${formatPKR(remainingPaisa)} left`
                      : `Over by ${formatPKR(Math.abs(remainingPaisa))}`}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}