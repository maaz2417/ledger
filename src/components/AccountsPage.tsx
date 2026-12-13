import { useState } from 'react';
import {
  Plus,
  ArrowRightLeft,
  Landmark,
  Smartphone,
  Banknote,
  PiggyBank,
  Pencil,
  Trash2,
  Check,
  X,
} from 'lucide-react';
import type { Account, Transaction, Transfer } from '../types/finance';
import { calculateAccountBalance } from '../utils/calculations';
import { formatDate, formatPKR } from '../utils/format';
import { db } from '../db/database';

interface AccountsPageProps {
  accounts: Account[];
  transactions: Transaction[];
  transfers: Transfer[];
}

export function AccountsPage({ accounts, transactions, transfers }: AccountsPageProps) {
  // Add Account state
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<Account['type']>('wallet');
  const [newOpeningRupees, setNewOpeningRupees] = useState('');

  // Inline Edit Opening Balance state
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [editOpeningRupees, setEditOpeningRupees] = useState('');

  // Transfer Form state
  const [fromAccountId, setFromAccountId] = useState(accounts[0]?.id ?? '');
  const [toAccountId, setToAccountId] = useState(accounts[1]?.id ?? '');
  const [transferRupees, setTransferRupees] = useState('');
  const [transferDate, setTransferDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [transferNotes, setTransferNotes] = useState('');
  const [transferError, setTransferError] = useState('');

  const getAccountName = (id: string) =>
    accounts.find((acc) => acc.id === id)?.name ?? 'Unknown';

  const getAccountIcon = (type: Account['type']) => {
    switch (type) {
      case 'bank':
        return <Landmark className="w-4 h-4 text-blue-400" />;
      case 'wallet':
        return <Smartphone className="w-4 h-4 text-emerald-400" />;
      case 'savings':
        return <PiggyBank className="w-4 h-4 text-amber-400" />;
      default:
        return <Banknote className="w-4 h-4 text-zinc-300" />;
    }
  };

  // Create a new account
  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const openingPaisa = Math.round((parseFloat(newOpeningRupees) || 0) * 100);

    await db.accounts.add({
      id: `acc-${crypto.randomUUID()}`,
      name: newName.trim(),
      type: newType,
      openingBalancePaisa: openingPaisa,
    });

    setNewName('');
    setNewOpeningRupees('');
  };

  // Save edited opening balance
  const handleSaveOpening = async (accountId: string) => {
    const updatedPaisa = Math.round((parseFloat(editOpeningRupees) || 0) * 100);
    await db.accounts.update(accountId, { openingBalancePaisa: updatedPaisa });
    setEditingAccountId(null);
  };

  // Record an internal transfer
  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setTransferError('');

    const sourceId = fromAccountId || accounts[0]?.id;
    const destId = toAccountId || accounts[1]?.id;
    const parsedRupees = parseFloat(transferRupees);

    if (!sourceId || !destId || sourceId === destId) {
      setTransferError('Please choose two different accounts.');
      return;
    }
    if (isNaN(parsedRupees) || parsedRupees <= 0) {
      setTransferError('Enter a valid transfer amount.');
      return;
    }

    await db.transfers.add({
      id: `tr-${crypto.randomUUID()}`,
      fromAccountId: sourceId,
      toAccountId: destId,
      amountPaisa: Math.round(parsedRupees * 100),
      date: transferDate,
      notes: transferNotes.trim() || undefined,
      createdAt: Date.now(),
    });

    setTransferRupees('');
    setTransferNotes('');
  };

  const handleDeleteTransfer = async (tr: Transfer) => {
    if (window.confirm(`Delete transfer of ${formatPKR(tr.amountPaisa)}?`)) {
      await db.transfers.delete(tr.id);
    }
  };

  const sortedTransfers = [...transfers].sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">Accounts & Transfers</h1>
        <p className="text-sm text-zinc-400">
          Manage wallet opening balances and move money between accounts without affecting income/expense totals
        </p>
      </div>

      {/* Account Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {accounts.map((account) => {
          const liveBalance = calculateAccountBalance(account, transactions, transfers);
          const isEditing = editingAccountId === account.id;

          return (
            <div
              key={account.id}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center">
                      {getAccountIcon(account.type)}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-zinc-100">{account.name}</h3>
                      <p className="text-xs text-zinc-500 capitalize">{account.type}</p>
                    </div>
                  </div>
                </div>

                <p className="text-xl font-semibold text-zinc-100 mt-2">
                  {formatPKR(liveBalance)}
                </p>
              </div>

              {/* Opening Balance Editor */}
              <div className="mt-4 pt-3 border-t border-zinc-800/80">
                {isEditing ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step="0.01"
                      value={editOpeningRupees}
                      onChange={(e) => setEditOpeningRupees(e.target.value)}
                      className="w-full px-2 py-1 rounded bg-zinc-950 border border-zinc-700 text-xs text-zinc-100 focus:outline-none focus:border-blue-500"
                    />
                    <button
                      onClick={() => handleSaveOpening(account.id)}
                      className="p-1 text-emerald-400 hover:bg-zinc-800 rounded"
                      title="Save"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setEditingAccountId(null)}
                      className="p-1 text-zinc-400 hover:bg-zinc-800 rounded"
                      title="Cancel"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span>Opening: {formatPKR(account.openingBalancePaisa)}</span>
                    <button
                      onClick={() => {
                        setEditingAccountId(account.id);
                        setEditOpeningRupees((account.openingBalancePaisa / 100).toString());
                      }}
                      className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Two-Column Forms: Transfer Money + Add New Account */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Internal Transfer Form */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <ArrowRightLeft className="w-4 h-4 text-blue-400" />
            <h2 className="text-base font-semibold text-zinc-100">Transfer Between Accounts</h2>
          </div>

          <form onSubmit={handleTransfer} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">From</label>
                <select
                  value={fromAccountId || accounts[0]?.id || ''}
                  onChange={(e) => setFromAccountId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-blue-500"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">To</label>
                <select
                  value={toAccountId || accounts[1]?.id || ''}
                  onChange={(e) => setToAccountId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-blue-500"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Amount (Rs.)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0"
                  value={transferRupees}
                  onChange={(e) => setTransferRupees(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Date</label>
                <input
                  type="date"
                  value={transferDate}
                  onChange={(e) => setTransferDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Note (Optional)</label>
              <input
                type="text"
                placeholder="e.g., ATM withdrawal, JazzCash top-up"
                value={transferNotes}
                onChange={(e) => setTransferNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500"
              />
            </div>

            {transferError && <p className="text-xs text-rose-400">{transferError}</p>}

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white transition-colors"
            >
              Record Transfer
            </button>
          </form>
        </div>

        {/* Create New Account Form */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Plus className="w-4 h-4 text-emerald-400" />
            <h2 className="text-base font-semibold text-zinc-100">Add New Account</h2>
          </div>

          <form onSubmit={handleAddAccount} className="space-y-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Account Name</label>
              <input
                type="text"
                placeholder="e.g., NayaPay, Meezan Bank, Emergency Cash"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Account Type</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as Account['type'])}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-blue-500"
                >
                  <option value="wallet">Mobile Wallet</option>
                  <option value="bank">Bank Account</option>
                  <option value="cash">Cash</option>
                  <option value="savings">Savings</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Opening Balance (Rs.)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0"
                  value={newOpeningRupees}
                  onChange={(e) => setNewOpeningRupees(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm font-medium text-zinc-100 transition-colors mt-2"
            >
              Create Account
            </button>
          </form>
        </div>
      </div>

      {/* Transfer History */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <h2 className="text-base font-semibold text-zinc-100 mb-3">Recent Transfers</h2>
        {sortedTransfers.length === 0 ? (
          <p className="text-sm text-zinc-500">No internal transfers recorded yet.</p>
        ) : (
          <div className="divide-y divide-zinc-800/80">
            {sortedTransfers.map((tr) => (
              <div key={tr.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-zinc-200">
                    {getAccountName(tr.fromAccountId)} → {getAccountName(tr.toAccountId)}
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {formatDate(tr.date)}
                    {tr.notes ? ` • ${tr.notes}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-blue-400">
                    {formatPKR(tr.amountPaisa)}
                  </span>
                  <button
                    onClick={() => handleDeleteTransfer(tr)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-zinc-800"
                    title="Delete transfer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}