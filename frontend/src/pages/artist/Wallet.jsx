import { useEffect, useState } from 'react';
import { Coins, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import DashboardShell from '../../components/layout/DashboardShell';
import { Card, StatPill, Badge } from '../../components/ui/Primitives';
import { useApp } from '../../lib/AppContext';

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function ArtistWallet() {
  const { apiRequest } = useApp();
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    apiRequest('/artist/wallet')
      .then((data) => !cancelled && setWallet(data))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [apiRequest]);

  if (loading || !wallet) {
    return (
      <DashboardShell>
        <p className="text-sm text-bone-300">Loading your wallet...</p>
      </DashboardShell>
    );
  }

  const earned = wallet.ledger.filter((l) => l.type === 'earn').reduce((sum, l) => sum + l.amount, 0);
  const spent = wallet.ledger.filter((l) => l.type === 'spend').reduce((sum, l) => sum + Math.abs(l.amount), 0);

  return (
    <DashboardShell>
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Points wallet</h1>
      <p className="mt-1 text-sm text-bone-300">Artists earn bonus points when the admin economy engine rewards standout tracks.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatPill label="Current balance" value={wallet.balance} icon={Coins} tone="amber" />
        <StatPill label="Total earned" value={earned} icon={ArrowUpRight} tone="success" />
        <StatPill label="Total spent" value={spent} icon={ArrowDownRight} tone="danger" />
      </div>

      <div className="mt-6">
        <h2 className="mb-3 font-display text-lg font-semibold">Transaction history</h2>
        {wallet.ledger.length === 0 ? (
          <Card className="p-5 text-sm text-bone-300">No transactions yet.</Card>
        ) : (
          <div className="space-y-2">
            {wallet.ledger.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between rounded-xl border border-ink-600/60 bg-ink-800/40 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm text-bone-100">{entry.reason}</p>
                  <p className="text-xs text-bone-300">{formatDate(entry.createdAt)}</p>
                </div>
                <Badge tone={entry.amount >= 0 ? 'success' : 'danger'}>
                  {entry.amount >= 0 ? '+' : ''}
                  {entry.amount} pts
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
