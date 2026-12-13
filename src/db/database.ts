import Dexie, { type EntityTable } from 'dexie';
import type {
  Account,
  CategoryBudget,
  MonthlyBudget,
  Transaction,
  Transfer,
} from '../types/finance';

class LedgerDatabase extends Dexie {
  transactions!: EntityTable<Transaction, 'id'>;
  accounts!: EntityTable<Account, 'id'>;
  transfers!: EntityTable<Transfer, 'id'>;
  budgets!: EntityTable<MonthlyBudget, 'month'>;
  categoryBudgets!: EntityTable<CategoryBudget, 'id'>;

  constructor() {
    super('LedgerDB');

    // Version 1 (Milestone 2)
    this.version(1).stores({
      transactions: 'id, type, category, accountId, date, createdAt',
      accounts: 'id, name, type',
      budgets: 'month',
    });

    // Version 2 (Milestone 3): Adds transfers & categoryBudgets without wiping existing data
    this.version(2).stores({
      transactions: 'id, type, category, accountId, date, createdAt',
      accounts: 'id, name, type',
      transfers: 'id, fromAccountId, toAccountId, date, createdAt',
      budgets: 'month',
      categoryBudgets: 'id, month, category',
    });
  }
}

export const db = new LedgerDatabase();

export async function initializeDatabase() {
  const accountCount = await db.accounts.count();

  if (accountCount === 0) {
    await db.accounts.bulkAdd([
      { id: 'acc-bank', name: 'Bank Account', type: 'bank', openingBalancePaisa: 0 },
      { id: 'acc-easypaisa', name: 'Easypaisa', type: 'wallet', openingBalancePaisa: 0 },
      { id: 'acc-jazzcash', name: 'JazzCash', type: 'wallet', openingBalancePaisa: 0 },
      { id: 'acc-cash', name: 'Cash Wallet', type: 'cash', openingBalancePaisa: 0 },
    ]);
  }

  const currentMonth = '2026-12';
  const existingBudget = await db.budgets.get(currentMonth);

  if (!existingBudget) {
    await db.budgets.put({
      month: currentMonth,
      overallLimitPaisa: 2500000, // Default Rs. 25,000 limit
    });
  }
}