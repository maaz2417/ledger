import type { Account, MonthlyBudget, Transaction } from '../types/finance';

export const mockAccounts: Account[] = [
  { id: 'acc-1', name: 'Bank Account', type: 'bank', balancePaisa: 4500000 }, // Rs. 45,000
  { id: 'acc-2', name: 'Easypaisa', type: 'wallet', balancePaisa: 850000 },   // Rs. 8,500
  { id: 'acc-3', name: 'JazzCash', type: 'wallet', balancePaisa: 420000 },    // Rs. 4,200
  { id: 'acc-4', name: 'Cash Wallet', type: 'cash', balancePaisa: 630000 },   // Rs. 6,300
];

export const mockMonthlyBudget: MonthlyBudget = {
  month: '2026-12',
  overallLimitPaisa: 2500000, // Rs. 25,000 monthly spending limit
};

export const mockTransactions: Transaction[] = [
  {
    id: 'tx-1',
    title: 'Freelance Web Project',
    amountPaisa: 3000000, // Rs. 30,000
    type: 'income',
    category: 'Freelancing',
    accountId: 'acc-1',
    date: '2026-12-01',
    notes: 'Frontend milestone payment',
  },
  {
    id: 'tx-2',
    title: 'Dinner with Friends',
    amountPaisa: 245000, // Rs. 2,450
    type: 'expense',
    category: 'Food',
    accountId: 'acc-2',
    date: '2026-12-03',
  },
  {
    id: 'tx-3',
    title: 'Fuel Refill',
    amountPaisa: 300000, // Rs. 3,000
    type: 'expense',
    category: 'Transport',
    accountId: 'acc-4',
    date: '2026-12-04',
  },
  {
    id: 'tx-4',
    title: 'Monthly Gym Membership',
    amountPaisa: 350000, // Rs. 3,500
    type: 'expense',
    category: 'Healthcare',
    accountId: 'acc-2',
    date: '2026-12-05',
  },
  {
    id: 'tx-5',
    title: 'University Books & Printouts',
    amountPaisa: 120000, // Rs. 1,200
    type: 'expense',
    category: 'Education',
    accountId: 'acc-4',
    date: '2026-12-06',
  },
  {
    id: 'tx-6',
    title: 'Monthly Allowance',
    amountPaisa: 1500000, // Rs. 15,000
    type: 'income',
    category: 'Allowance',
    accountId: 'acc-1',
    date: '2026-12-07',
  },
  {
    id: 'tx-7',
    title: 'Coffee & Snacks',
    amountPaisa: 85000, // Rs. 850
    type: 'expense',
    category: 'Food',
    accountId: 'acc-3',
    date: '2026-12-07',
  },
];