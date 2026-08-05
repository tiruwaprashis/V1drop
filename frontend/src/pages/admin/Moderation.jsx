import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Flag, RotateCcw } from 'lucide-react';
import DashboardShell from '../../components/layout/DashboardShell';
import { Card, Badge, Button, Avatar, EmptyState } from '../../components/ui/Primitives';
import { useApp } from '../../lib/AppContext';

const TABS = [
  { id: 'pending', label: 'Pending review' },
  { id: 'flagged', label: 'Flagged' },
  { id: 'approved', label: 'Approved' },
];

export default function AdminModeration() {
  const { apiRequest, moderateTrack } = useApp();
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('pending');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/admin/tracks');
      setTracks(data);
    } finally {
      setLoading(false);
    }
  }, [apiRequest]);

  useEffect(() => {
    load();
  }, [load]);

  const handleModerate = async (trackId, status) => {
    const updated = await moderateTrack(trackId, status);
    setTracks((prev) => prev.map((t) => (t.id === trackId ? updated : t)));
  };

  const list = tracks
    .filter((t) => t.status === tab)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <DashboardShell>
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Track moderation</h1>
      <p className="mt-1 text-sm text-bone-300">Approve new uploads or flag tracks that need a closer look.</p>

      <div className="mt-5 flex gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium ${
              tab === t.id ? 'bg-amber-500 text-ink-950' : 'bg-ink-800/60 text-bone-300 hover:text-bone-100'
            }`}
          >
            {t.label} ({tracks.filter((x) => x.status === t.id).length})
          </button>
        ))}
      </div>

      {loading && <p className="mt-6 text-sm text-bone-300">Loading tracks...</p>}

      {!loading && list.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="Nothing here" text="This queue is empty right now." />
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {list.map((track) => (
            <Card key={track.id} className="flex flex-wrap items-center gap-4 p-5">
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl font-display text-sm font-semibold"
                style={{ backgroundColor: `${track.coverColor}22`, color: track.coverColor }}
              >
                {track.title.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-semibold">{track.title}</p>
                <div className="mt-0.5 flex items-center gap-2 text-sm text-bone-300">
                  <Avatar name={track.artist?.name ?? '?'} color={track.artist?.avatarColor ?? '#3A4457'} size="sm" />
                  {track.artist?.name}
                </div>
                <p className="mt-2 line-clamp-1 text-sm text-bone-300">{track.description}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {track.tags.map((tag) => (
                    <Badge key={tag}>#{tag}</Badge>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                {tab !== 'approved' && (
                  <Button variant="success" size="sm" onClick={() => handleModerate(track.id, 'approved')}>
                    <CheckCircle2 className="h-4 w-4" /> Approve
                  </Button>
                )}
                {tab !== 'flagged' && (
                  <Button variant="danger" size="sm" onClick={() => handleModerate(track.id, 'flagged')}>
                    <Flag className="h-4 w-4" /> Flag
                  </Button>
                )}
                {tab !== 'pending' && (
                  <Button variant="secondary" size="sm" onClick={() => handleModerate(track.id, 'pending')}>
                    <RotateCcw className="h-4 w-4" /> Reset
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
