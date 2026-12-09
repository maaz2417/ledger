import Dexie, { type EntityTable } from 'dexie';
import type { Account, MonthlyBudget, Transaction } from '../types/finance';

// Define the database class with strongly typed tables
class LedgerDatabase extends Dexie {
  transactions!: EntityTable<Transaction, 'id'>;
  accounts!: EntityTable<Account, 'id'>;
  budgets!: EntityTable<MonthlyBudget, 'month'>;

  constructor() {
    super('LedgerDB');

    // Version 1 schema: list indexed fields for fast querying
    this.version(1).stores({
      transactions: 'id, type, category, accountId, date, createdAt',
      accounts: 'id, name, type',
      budgets: 'month',
    });
  }
}

export const db = new LedgerDatabase();

// Seed default accounts & December 2026 limit if database is empty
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
      overallLimitPaisa: 2500000, // Default Rs. 25,000 limit (editable later)
    });
  }
}