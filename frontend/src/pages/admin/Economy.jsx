import { useCallback, useEffect, useState } from 'react';
import { Coins, Send } from 'lucide-react';
import DashboardShell from '../../components/layout/DashboardShell';
import { Card, Avatar, Badge, Button, StatPill } from '../../components/ui/Primitives';
import { useApp } from '../../lib/AppContext';

export default function AdminEconomy() {
  const { apiRequest, adjustPoints } = useApp();
  const [profiles, setProfiles] = useState([]);
  const [ledger, setLedger] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState('');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [users, recentLedger] = await Promise.all([apiRequest('/admin/users'), apiRequest('/admin/ledger')]);
      setProfiles(users);
      setLedger(recentLedger);
      setSelected((prev) => prev || users[0]?.id || '');
    } finally {
      setLoading(false);
    }
  }, [apiRequest]);

  useEffect(() => {
    load();
  }, [load]);

  const totalPoints = profiles.reduce((sum, p) => sum + p.points, 0);
  const totalIssued = ledger.filter((l) => l.type === 'earn').reduce((sum, l) => sum + l.amount, 0);
  const totalSpent = Math.abs(ledger.filter((l) => l.type === 'spend').reduce((sum, l) => sum + l.amount, 0));

  const handleAdjust = async (e) => {
    e.preventDefault();
    const value = Number(amount);
    if (!selected || !value) return;
    const member = profiles.find((p) => p.id === selected);
    try {
      await adjustPoints(selected, value, reason.trim() || undefined);
      setNotice(`${value > 0 ? 'Credited' : 'Deducted'} ${Math.abs(value)} pts ${value > 0 ? 'to' : 'from'} ${member?.name}.`);
      setAmount('');
      setReason('');
      await load(); // refresh balances + ledger
    } catch (err) {
      setNotice(err.message);
    } finally {
      setTimeout(() => setNotice(''), 3500);
    }
  };

  return (
    <DashboardShell>
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Points economy</h1>
      <p className="mt-1 text-sm text-bone-300">Monitor the loyalty system and manually adjust balances when needed.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatPill label="Points in circulation" value={totalPoints} icon={Coins} tone="amber" />
        <StatPill label="Total ever issued" value={totalIssued} tone="success" />
        <StatPill label="Total ever spent" value={totalSpent} tone="danger" />
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-bone-300">Loading economy data...</p>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <Card className="p-5">
            <p className="mb-4 font-display text-sm font-semibold">Adjust a member's balance</p>
            <form onSubmit={handleAdjust} className="space-y-3">
              <select
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                className="w-full rounded-xl border border-ink-600 bg-ink-900/60 px-4 py-2.5 text-sm text-bone-100 focus:border-amber-500"
              >
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.points} pts
                  </option>
                ))}
              </select>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount (use negative to deduct)"
                className="w-full rounded-xl border border-ink-600 bg-ink-900/60 px-4 py-2.5 text-sm text-bone-100 placeholder:text-bone-300/50 focus:border-amber-500"
              />
              <input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason (optional)"
                className="w-full rounded-xl border border-ink-600 bg-ink-900/60 px-4 py-2.5 text-sm text-bone-100 placeholder:text-bone-300/50 focus:border-amber-500"
              />
              <Button type="submit" className="w-full">
                <Send className="h-4 w-4" /> Apply adjustment
              </Button>
              {notice && <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-400">{notice}</p>}
            </form>
          </Card>

          <Card className="p-5">
            <p className="mb-4 font-display text-sm font-semibold">Recent ledger activity</p>
            <div className="space-y-2">
              {ledger.length === 0 && <p className="text-sm text-bone-300">No ledger activity yet.</p>}
              {ledger.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between gap-3 rounded-lg bg-ink-900/40 px-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar name={entry.user?.name ?? '?'} color={entry.user?.avatarColor ?? '#3A4457'} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm text-bone-100">{entry.user?.name}</p>
                      <p className="truncate text-xs text-bone-300">{entry.reason}</p>
                    </div>
                  </div>
                  <Badge tone={entry.amount >= 0 ? 'success' : 'danger'}>
                    {entry.amount >= 0 ? '+' : ''}
                    {entry.amount}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}
