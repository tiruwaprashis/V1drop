import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UploadCloud, Play, ArrowBigUp, ArrowBigDown, MessageCircle, ShieldAlert } from 'lucide-react';
import DashboardShell from '../../components/layout/DashboardShell';
import { usePlayer } from '../../lib/PlayerContext';
import { useApp } from '../../lib/AppContext';
import { Button, Badge, StatPill, EmptyState } from '../../components/ui/Primitives';
import Equalizer from '../../components/player/Equalizer';
import CommentSection from '../../components/feed/CommentSection';

const STATUS_TONE = { approved: 'success', pending: 'default', flagged: 'danger' };
const STATUS_LABEL = { approved: 'Live', pending: 'In review', flagged: 'Flagged' };

export default function ArtistTracks() {
  const { currentUser, apiRequest, registerPlay } = useApp();
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayer();
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openTrackId, setOpenTrackId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/artist/tracks');
      setTracks(data);
    } finally {
      setLoading(false);
    }
  }, [apiRequest]);

  useEffect(() => {
    load();
  }, [load]);

  const patchTrack = (id, patch) => setTracks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const handlePlay = async (track) => {
    const isActive = currentTrack?.id === track.id;
    if (isActive) {
      togglePlay();
      return;
    }
    playTrack(track, async (trackId) => {
      try {
        const res = await registerPlay(trackId);
        patchTrack(trackId, { plays: res.plays });
      } catch {
        // ignore
      }
    });
  };

  const totals = tracks.reduce(
    (acc, t) => ({
      plays: acc.plays + t.plays,
      upvotes: acc.upvotes + t.upvotes,
      comments: acc.comments + (t.commentCount ?? 0),
    }),
    { plays: 0, upvotes: 0, comments: 0 }
  );

  return (
    <DashboardShell>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">My tracks</h1>
          <p className="mt-1 text-sm text-bone-300">Manage uploads and watch community reaction roll in.</p>
        </div>
        <Button as={Link} to="/artist/upload">
          <UploadCloud className="h-4 w-4" /> Upload a track
        </Button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatPill label="Total plays" value={totals.plays.toLocaleString()} tone="amber" />
        <StatPill label="Total upvotes" value={totals.upvotes} tone="success" />
        <StatPill label="Reviews received" value={totals.comments} tone="violet" />
      </div>

      {!currentUser.verified && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-300">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          Your profile isn't verified yet. Verified artists get a badge in the feed — an admin will review your
          account soon.
        </div>
      )}

      {loading && <p className="text-sm text-bone-300">Loading your tracks...</p>}

      {!loading && tracks.length === 0 ? (
        <EmptyState
          icon={UploadCloud}
          title="No tracks yet"
          text="Upload your first track to start collecting real listener feedback."
          action={
            <Button as={Link} to="/artist/upload" size="sm">
              Upload a track
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {tracks.map((track) => {
            const isActive = currentTrack?.id === track.id;
            const playing = isActive && isPlaying;
            return (
              <div key={track.id} className="rounded-2xl border border-ink-600/60 bg-ink-800/60 shadow-panel">
                <div className="flex gap-4 p-5">
                  <button
                    onClick={() => handlePlay(track)}
                    className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${track.coverColor}22` }}
                  >
                    <Play className={playing ? 'h-5 w-5 rotate-90 text-bone-100' : 'ml-0.5 h-5 w-5 text-bone-100'} fill="currentColor" />
                    {isActive && <Equalizer active={isPlaying} className="absolute bottom-1.5 right-1.5" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="truncate font-display text-lg font-semibold">{track.title}</h3>
                      <Badge tone={STATUS_TONE[track.status]}>{STATUS_LABEL[track.status]}</Badge>
                    </div>
                    <p className="mt-1 line-clamp-1 text-sm text-bone-300">{track.description}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-bone-300">
                      <span className="font-mono text-xs">{track.plays.toLocaleString()} plays</span>
                      <span className="flex items-center gap-1"><ArrowBigUp className="h-4 w-4 text-tuner-500" />{track.upvotes}</span>
                      <span className="flex items-center gap-1"><ArrowBigDown className="h-4 w-4 text-flag-500" />{track.downvotes}</span>
                      <button
                        onClick={() => setOpenTrackId(openTrackId === track.id ? null : track.id)}
                        className="ml-auto flex items-center gap-1.5 hover:text-amber-400"
                      >
                        <MessageCircle className="h-4 w-4" />
                        {track.commentCount ?? 0} reviews
                      </button>
                    </div>
                  </div>
                </div>
                {openTrackId === track.id && (
                  <div className="border-t border-ink-600/60 px-5 py-4">
                    <CommentSection trackId={track.id} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
