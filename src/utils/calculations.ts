import type { Account, Transaction, Transfer } from '../types/finance';

export function calculateAccountBalance(
  account: Account,
  transactions: Transaction[],
  transfers: Transfer[]
): number {
  const income = transactions
    .filter((tx) => tx.accountId === account.id && tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amountPaisa, 0);

  const expenses = transactions
    .filter((tx) => tx.accountId === account.id && tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amountPaisa, 0);

  const transfersIn = transfers
    .filter((tr) => tr.toAccountId === account.id)
    .reduce((sum, tr) => sum + tr.amountPaisa, 0);

  const transfersOut = transfers
    .filter((tr) => tr.fromAccountId === account.id)
    .reduce((sum, tr) => sum + tr.amountPaisa, 0);

  return account.openingBalancePaisa + income - expenses + transfersIn - transfersOut;
}