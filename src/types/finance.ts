export type TransactionType = 'income' | 'expense';

export interface Account {
  id: string;
  name: string;
  type: 'cash' | 'bank' | 'wallet' | 'savings';
  balancePaisa: number; // Stored in integer paisa (100 paisa = 1 PKR)
}

export interface Transaction {
  id: string;
  title: string;
  amountPaisa: number; // Always positive; 'type' decides if it adds or subtracts
  type: TransactionType;
  category: string;
  accountId: string;
  date: string; // YYYY-MM-DD format
  notes?: string;
}

export interface MonthlyBudget {
  month: string; // e.g., "2026-12"
  overallLimitPaisa: number;
}