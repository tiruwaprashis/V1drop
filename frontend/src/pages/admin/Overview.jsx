import { useEffect, useState } from 'react';
import { Users, Music4, MessageCircle, Coins } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import DashboardShell from '../../components/layout/DashboardShell';
import { Card, StatPill, Badge } from '../../components/ui/Primitives';
import { useApp } from '../../lib/AppContext';

const PIE_COLORS = ['#FF8A3D', '#7357FF', '#3ED598'];

export default function AdminOverview() {
  const { apiRequest } = useApp();
  const [analytics, setAnalytics] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([apiRequest('/admin/analytics'), apiRequest('/admin/reports')])
      .then(([a, r]) => {
        if (cancelled) return;
        setAnalytics(a);
        setReports(r);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [apiRequest]);

  if (loading || !analytics) {
    return (
      <DashboardShell>
        <p className="text-sm text-bone-300">Loading platform overview...</p>
      </DashboardShell>
    );
  }

  const trackChartData = analytics.topTracks.map((t) => ({
    name: t.title.length > 12 ? `${t.title.slice(0, 12)}…` : t.title,
    plays: t.plays,
    upvotes: t.upvotes,
  }));

  return (
    <DashboardShell>
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Platform overview</h1>
      <p className="mt-1 text-sm text-bone-300">A snapshot of everything moving through v1drop right now.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatPill label="Artists" value={analytics.artistCount} icon={Music4} tone="amber" />
        <StatPill label="Listeners" value={analytics.listenerCount} icon={Users} tone="violet" />
        <StatPill label="Reviews left" value={analytics.commentCount} icon={MessageCircle} tone="success" />
        <StatPill label="Points in circulation" value={analytics.pointsInCirculation} icon={Coins} tone="default" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <p className="mb-4 font-display text-sm font-semibold">Top tracks by plays</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trackChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1C222F" vertical={false} />
                <XAxis dataKey="name" stroke="#8B92A5" fontSize={12} tickLine={false} />
                <YAxis stroke="#8B92A5" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#151A24', border: '1px solid #262E3D', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="plays" fill="#FF8A3D" radius={[6, 6, 0, 0]} />
                <Bar dataKey="upvotes" fill="#7357FF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <p className="mb-4 font-display text-sm font-semibold">Track status mix</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={analytics.statusBreakdown} dataKey="count" nameKey="status" innerRadius={50} outerRadius={80} paddingAngle={4}>
                  {analytics.statusBreakdown.map((entry, i) => (
                    <Cell key={entry.status} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#151A24', border: '1px solid #262E3D', borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs text-bone-300">
            {analytics.statusBreakdown.map((entry, i) => (
              <span key={entry.status} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                {entry.status} ({entry.count})
              </span>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-6">
        <h2 className="mb-3 font-display text-lg font-semibold">Recent system activity</h2>
        <div className="space-y-2">
          {reports.length === 0 && <p className="text-sm text-bone-300">No activity yet.</p>}
          {reports.map((r) => (
            <Card key={r.id} className="flex items-center justify-between gap-3 p-4">
              <p className="text-sm text-bone-200">{r.message}</p>
              <Badge tone={r.type === 'flag' ? 'danger' : 'default'}>{r.type}</Badge>
            </Card>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
