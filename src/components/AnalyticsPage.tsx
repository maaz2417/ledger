import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import { Download, Lightbulb, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { Account, CategoryBudget, MonthlyBudget, Transaction } from '../types/finance';
import { formatPKR } from '../utils/format';

interface AnalyticsPageProps {
  month: string; // e.g., "2026-12"
  transactions: Transaction[];
  accounts: Account[];
  overallBudget?: MonthlyBudget;
  categoryBudgets: CategoryBudget[];
}

const CHART_COLORS = [
  '#3b82f6', // blue
  '#10b981', // emerald
  '#f59e0b', // amber
  '#f43f5e', // rose
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#ec4899', // pink
  '#64748b', // slate
];

export function AnalyticsPage({
  month,
  transactions,
  accounts,
  overallBudget,
  categoryBudgets,
}: AnalyticsPageProps) {
  const monthlyTransactions = transactions.filter((tx) => tx.date.startsWith(month));

  const monthlyIncomePaisa = monthlyTransactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amountPaisa, 0);

  const monthlyExpensePaisa = monthlyTransactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amountPaisa, 0);

  const netSavingsPaisa = monthlyIncomePaisa - monthlyExpensePaisa;
  const overallLimitPaisa = overallBudget?.overallLimitPaisa ?? 2500000;

  // Bar Chart data: Income vs Expense vs Net Savings (in PKR)
  const incomeVsExpenseData = [
    { name: 'Income', amount: Math.round(monthlyIncomePaisa / 100), fill: '#10b981' },
    { name: 'Expenses', amount: Math.round(monthlyExpensePaisa / 100), fill: '#f43f5e' },
    {
      name: 'Net Savings',
      amount: Math.round(Math.max(netSavingsPaisa, 0) / 100),
      fill: '#3b82f6',
    },
  ];

  // Donut Chart data: Expenses grouped by category
  const categoryTotalsMap = new Map<string, number>();
  monthlyTransactions
    .filter((tx) => tx.type === 'expense')
    .forEach((tx) => {
      const current = categoryTotalsMap.get(tx.category) ?? 0;
      categoryTotalsMap.set(tx.category, current + tx.amountPaisa);
    });

  const categoryChartData = Array.from(categoryTotalsMap.entries())
    .map(([name, valuePaisa]) => ({
      name,
      valuePaisa,
      value: Math.round(valuePaisa / 100),
    }))
    .sort((a, b) => b.valuePaisa - a.valuePaisa);

  // Rule-based End-of-Month Savings Suggestions
  const suggestions: { type: 'good' | 'warn' | 'tip'; text: string }[] = [];

  if (monthlyExpensePaisa === 0) {
    suggestions.push({
      type: 'tip',
      text: 'Add a few December expenses to unlock personalized savings suggestions.',
    });
  } else {
    // 1. Overall limit check
    if (monthlyExpensePaisa > overallLimitPaisa) {
      const overBy = monthlyExpensePaisa - overallLimitPaisa;
      suggestions.push({
        type: 'warn',
        text: `You exceeded your monthly limit by ${formatPKR(overBy)}. Try reducing non-essential spending next month to stay under ${formatPKR(overallLimitPaisa)}.`,
      });
    } else {
      const savedUnderLimit = overallLimitPaisa - monthlyExpensePaisa;
      suggestions.push({
        type: 'good',
        text: `Great discipline! You are ${formatPKR(savedUnderLimit)} under your monthly spending limit of ${formatPKR(overallLimitPaisa)}.`,
      });
    }

    // 2. Top spending category insight
    if (categoryChartData.length > 0) {
      const topCat = categoryChartData[0];
      const topPct = Math.round((topCat.valuePaisa / monthlyExpensePaisa) * 100);
      const cut20Paisa = Math.round(topCat.valuePaisa * 0.2);

      suggestions.push({
        type: 'tip',
        text: `Your biggest expense is ${topCat.name} (${formatPKR(topCat.valuePaisa)}, ${topPct}% of spending). Cutting it by just 20% next month would save ${formatPKR(cut20Paisa)}.`,
      });
    }

    // 3. Over-budget category alerts
    categoryBudgets.forEach((cb) => {
      const spent = categoryTotalsMap.get(cb.category) ?? 0;
      if (spent > cb.limitPaisa) {
        suggestions.push({
          type: 'warn',
          text: `You went over your ${cb.category} budget by ${formatPKR(spent - cb.limitPaisa)}.`,
        });
      }
    });

    // 4. Savings rate check
    if (monthlyIncomePaisa > 0) {
      const savingsRate = Math.round((netSavingsPaisa / monthlyIncomePaisa) * 100);
      if (savingsRate >= 20) {
        suggestions.push({
          type: 'good',
          text: `Solid savings rate: you saved ${savingsRate}% of your income this month.`,
        });
      } else if (savingsRate > 0) {
        suggestions.push({
          type: 'tip',
          text: `Your current savings rate is ${savingsRate}%. Aiming for 20%+ is a great target for next month.`,
        });
      }
    }
  }

  // Export all transactions to CSV
  const handleExportCSV = () => {
    const getAccountName = (id: string) =>
      accounts.find((acc) => acc.id === id)?.name ?? 'Unknown';

    const headers = ['Date', 'Title', 'Type', 'Category', 'Account', 'Amount (PKR)', 'Notes'];
    const rows = [...transactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((tx) => [
        tx.date,
        `"${tx.title.replace(/"/g, '""')}"`,
        tx.type,
        tx.category,
        `"${getAccountName(tx.accountId)}"`,
        (tx.amountPaisa / 100).toFixed(2),
        `"${(tx.notes ?? '').replace(/"/g, '""')}"`,
      ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ledger-transactions-${month}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header + CSV Export */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">Analytics & Insights</h1>
          <p className="text-sm text-zinc-400">
            December 2026 visual reports and end-of-month savings summary
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-sm font-medium text-zinc-100 transition-colors self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income vs Expense Bar Chart */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-blue-400" />
            <h2 className="text-base font-semibold text-zinc-100">Income vs. Expenses</h2>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incomeVsExpenseData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis dataKey="name" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: '#27272a', opacity: 0.4 }}
                  contentStyle={{
                    backgroundColor: '#18181b',
                    borderColor: '#27272a',
                    borderRadius: '8px',
                    color: '#f4f4f5',
                  }}
                  formatter={(value) => [`Rs. ${Number(value ?? 0).toLocaleString('en-PK')}`, 'Amount']}
                />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                  {incomeVsExpenseData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Donut Chart */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <h2 className="text-base font-semibold text-zinc-100 mb-4">Expense Distribution</h2>

          {categoryChartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-zinc-500">
              No expenses recorded for December 2026 yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {categoryChartData.map((_, idx) => (
                        <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#18181b',
                        borderColor: '#27272a',
                        borderRadius: '8px',
                        color: '#f4f4f5',
                      }}
                      formatter={(value) => [`Rs. ${Number(value ?? 0).toLocaleString('en-PK')}`, 'Spent']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2.5">
                {categoryChartData.map((item, idx) => {
                  const pct = Math.round((item.valuePaisa / monthlyExpensePaisa) * 100);
                  return (
                    <div key={item.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                        />
                        <span className="text-zinc-300 truncate">{item.name}</span>
                      </div>
                      <span className="text-zinc-400 shrink-0 ml-2">
                        {formatPKR(item.valuePaisa)} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* End-of-Month Savings Suggestions */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="w-4 h-4 text-amber-400" />
          <h2 className="text-base font-semibold text-zinc-100">End-of-Month Summary & Suggestions</h2>
        </div>

        <div className="space-y-3">
          {suggestions.map((item, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 p-3.5 rounded-lg border text-sm ${
                item.type === 'good'
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-200'
                  : item.type === 'warn'
                    ? 'bg-rose-500/10 border-rose-500/20 text-rose-200'
                    : 'bg-zinc-950/60 border-zinc-800 text-zinc-300'
              }`}
            >
              {item.type === 'good' && (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              )}
              {item.type === 'warn' && (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              {item.type === 'tip' && (
                <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              )}
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}