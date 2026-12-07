import { Wallet } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
      <div className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 px-6 py-4 rounded-xl">
        <Wallet className="w-6 h-6 text-blue-500" />
        <h1 className="text-xl font-semibold tracking-tight">Ledger v0.1.0</h1>
      </div>
    </div>
  );
}

export default App;