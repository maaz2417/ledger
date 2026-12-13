export type TransactionType = 'income' | 'expense';

export interface Account {
  id: string;
  name: string;
  type: 'cash' | 'bank' | 'wallet' | 'savings';
  openingBalancePaisa: number;
}

export interface Transaction {
  id: string;
  title: string;
  amountPaisa: number; // Always positive integer paisa
  type: TransactionType;
  category: string;
  accountId: string;
  date: string; // YYYY-MM-DD
  notes?: string;
  createdAt: number;
}

export interface Transfer {
  id: string;
  fromAccountId: string;
  toAccountId: string;
  amountPaisa: number; // Always positive integer paisa
  date: string; // YYYY-MM-DD
  notes?: string;
  createdAt: number;
}

export interface MonthlyBudget {
  month: string; // Primary key, e.g., "2026-12"
  overallLimitPaisa: number;
}

export interface CategoryBudget {
  id: string; // e.g., "2026-12:Food"
  month: string; // "2026-12"
  category: string;
  limitPaisa: number;
}