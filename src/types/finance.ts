export type TransactionType = 'income' | 'expense';

export interface Account {
  id: string;
  name: string;
  type: 'cash' | 'bank' | 'wallet' | 'savings';
  openingBalancePaisa: number; // Starting balance before recorded transactions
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
  createdAt: number; // Timestamp for sorting entries on the same day
}

export interface MonthlyBudget {
  month: string; // Primary key, e.g., "2026-12"
  overallLimitPaisa: number;
}