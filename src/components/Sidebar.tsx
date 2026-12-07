import {
  LayoutDashboard,
  ArrowLeftRight,
  PieChart,
  Target,
  BarChart3,
  Tags,
  Wallet,
  Settings,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';

export type NavTab =
  | 'overview'
  | 'transactions'
  | 'budgets'
  | 'savings'
  | 'analytics'
  | 'categories'
  | 'accounts'
  | 'settings';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const navItems: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'budgets', label: 'Budgets', icon: PieChart },
  { id: 'savings', label: 'Savings', icon: Target },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'categories', label: 'Categories', icon: Tags },
  { id: 'accounts', label: 'Accounts', icon: Wallet },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ activeTab, onSelectTab }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (tab: NavTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between bg-zinc-900 border-b border-zinc-800 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
            <Wallet className="w-4 h-4 text-blue-400" />
          </div>
          <span className="font-semibold text-zinc-100 tracking-tight">Ledger</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Desktop & Mobile Drawer Sidebar */}
      <aside
        className={`${
          mobileOpen ? 'block' : 'hidden'
        } lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-zinc-900 border-r border-zinc-800 min-h-screen p-4 justify-between`}
      >
        <div>
          {/* Brand Header (Desktop) */}
          <div className="hidden lg:flex items-center gap-3 px-2 py-3 mb-6">
            <div className="w-9 h-9 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
              <Wallet className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h1 className="font-semibold text-zinc-100 tracking-tight leading-none">Ledger</h1>
              <span className="text-xs text-zinc-500">Personal Finance</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-600/15 text-blue-400 border border-blue-500/20'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Version Footer */}
        <div className="pt-4 mt-6 border-t border-zinc-800 px-2">
          <p className="text-xs text-zinc-500">Local-First • PKR</p>
          <p className="text-xs text-zinc-600 mt-0.5">v0.1.0</p>
        </div>
      </aside>
    </>
  );
}