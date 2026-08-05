import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import DashboardShell from '../../components/layout/DashboardShell';
import { Card, Avatar, Badge } from '../../components/ui/Primitives';
import { useApp } from '../../lib/AppContext';

const ROLE_TONE = { admin: 'violet', artist: 'amber', user: 'default' };
const ROLE_LABEL = { admin: 'Admin', artist: 'Artist', user: 'Listener' };

export default function AdminDirectory() {
  const { apiRequest } = useApp();
  const [profiles, setProfiles] = useState([]);
  const [trackCounts, setTrackCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [users, tracks] = await Promise.all([apiRequest('/admin/users'), apiRequest('/admin/tracks')]);
      setProfiles(users);
      const counts = {};
      tracks.forEach((t) => {
        counts[t.artistId] = (counts[t.artistId] || 0) + 1;
      });
      setTrackCounts(counts);
    } finally {
      setLoading(false);
    }
  }, [apiRequest]);

  useEffect(() => {
    load();
  }, [load]);

  const rows = useMemo(() => {
    return profiles
      .filter((p) => (roleFilter === 'all' ? true : p.role === roleFilter))
      .filter((p) => `${p.name} ${p.email}`.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [profiles, query, roleFilter]);

  return (
    <DashboardShell>
      <h1 className="font-display text-2xl font-bold sm:text-3xl">User directory</h1>
      <p className="mt-1 text-sm text-bone-300">Every account on the platform, at a glance.</p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-bone-300" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full rounded-full border border-ink-600 bg-ink-900/60 py-2 pl-9 pr-3 text-sm text-bone-100 placeholder:text-bone-300/50 focus:border-amber-500"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'user', 'artist', 'admin'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`rounded-full px-3.5 py-2 text-xs font-medium ${
                roleFilter === r ? 'bg-amber-500 text-ink-950' : 'bg-ink-800/60 text-bone-300 hover:text-bone-100'
              }`}
            >
              {r === 'all' ? 'All' : ROLE_LABEL[r]}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-bone-300">Loading directory...</p>
      ) : (
        <Card className="mt-6 overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-ink-600/60 text-xs uppercase tracking-wide text-bone-300">
                <th className="px-5 py-3 font-medium">Member</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Points</th>
                <th className="px-5 py-3 font-medium">Tracks</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="border-b border-ink-600/40 last:border-0">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={p.name} color={p.avatarColor} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-bone-100">{p.name}</p>
                        <p className="truncate text-xs text-bone-300">{p.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <Badge tone={ROLE_TONE[p.role]}>{ROLE_LABEL[p.role]}</Badge>
                  </td>
                  <td className="px-5 py-3 font-mono">{p.points}</td>
                  <td className="px-5 py-3 font-mono">{trackCounts[p.id] || 0}</td>
                  <td className="px-5 py-3">
                    {p.role === 'artist' ? (
                      <Badge tone={p.verified ? 'success' : 'default'}>{p.verified ? 'Verified' : 'Unverified'}</Badge>
                    ) : (
                      <span className="text-bone-300/60">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-bone-300">{new Date(p.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </DashboardShell>
  );
}
