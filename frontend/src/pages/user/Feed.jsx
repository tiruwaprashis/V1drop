import { useEffect, useMemo, useState, useCallback } from 'react';
import { Search, TrendingUp, Clock, Flame } from 'lucide-react';
import DashboardShell from '../../components/layout/DashboardShell';
import TrackCard from '../../components/feed/TrackCard';
import { EmptyState, StatPill } from '../../components/ui/Primitives';
import { useApp } from '../../lib/AppContext';

const SORTS = [
  { id: 'trending', label: 'Trending', icon: Flame },
  { id: 'top', label: 'Top voted', icon: TrendingUp },
  { id: 'new', label: 'Newest', icon: Clock },
];

export default function UserFeed() {
  const { currentUser, apiRequest, voteTrack, registerPlay } = useApp();
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sort, setSort] = useState('trending');
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/tracks');
      setTracks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [apiRequest]);

  useEffect(() => {
    load();
  }, [load]);

  const patchTrack = (id, patch) => setTracks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const handleVote = async (trackId, direction) => {
    try {
      const counts = await voteTrack(trackId, direction);
      patchTrack(trackId, { upvotes: counts.upvotes, downvotes: counts.downvotes, myVote: direction });
    } catch {
      // vote failed silently — counts simply won't update
    }
  };

  const handlePlay = async (trackId) => {
    try {
      const res = await registerPlay(trackId);
      patchTrack(trackId, { plays: res.plays });
    } catch {
      // play-count ping failed silently — playback itself is unaffected
    }
  };

  const visible = useMemo(() => {
    let list = tracks;
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (t) => t.title.toLowerCase().includes(q) || t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }
    if (sort === 'top') list = [...list].sort((a, b) => b.upvotes - a.upvotes);
    else if (sort === 'new') list = [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    else list = [...list].sort((a, b) => b.boosted - a.boosted || b.plays + b.upvotes * 5 - (a.plays + a.upvotes * 5));
    return list;
  }, [tracks, sort, query]);

  return (
    <DashboardShell>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Community feed</h1>
          <p className="mt-1 text-sm text-bone-300">Fresh drops from artists, waiting on your ears.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <StatPill label="Your points" value={currentUser.points} tone="amber" />
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-bone-300" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tracks or tags..."
            className="w-full rounded-full border border-ink-600 bg-ink-900/60 py-2 pl-9 pr-3 text-sm text-bone-100 placeholder:text-bone-300/50 focus:border-amber-500"
          />
        </div>
        <div className="flex gap-2">
          {SORTS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setSort(id)}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium ${
                sort === id ? 'bg-amber-500 text-ink-950' : 'bg-ink-800/60 text-bone-300 hover:text-bone-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading && <p className="text-sm text-bone-300">Loading the feed...</p>}
      {!loading && error && <p className="text-sm text-flag-500">{error}</p>}
      {!loading && !error && visible.length === 0 && (
        <EmptyState title="No tracks match your search" text="Try a different keyword or clear the search." />
      )}
      {!loading && !error && visible.length > 0 && (
        <div className="space-y-4">
          {visible.map((track) => (
            <TrackCard key={track.id} track={track} onVote={handleVote} onPlay={handlePlay} />
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
