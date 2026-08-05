import { useState } from 'react';
import { Play, Pause, ArrowBigUp, ArrowBigDown, MessageCircle, ShieldCheck, Flag } from 'lucide-react';
import clsx from 'clsx';
import { usePlayer } from '../../lib/PlayerContext';
import { useApp } from '../../lib/AppContext';
import { Badge } from '../ui/Primitives';
import Equalizer from '../player/Equalizer';
import CommentSection from './CommentSection';

// `track` already carries `artist`, `myVote`, `commentCount`, `upvotes`,
// `downvotes` etc. straight from the backend's serializer — no lookups
// into a separate profiles/votes/comments store needed.
// `onVote`/`onPlay` let the parent (which owns the tracks list) patch its
// local state after a successful mutation.
export default function TrackCard({ track, onVote, onPlay, defaultOpenComments = false }) {
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayer();
  const { currentUser } = useApp();
  const [showComments, setShowComments] = useState(defaultOpenComments);

  const artist = track.artist;
  const isActive = currentTrack?.id === track.id;
  const playing = isActive && isPlaying;
  const commentCount = track.commentCount ?? 0;

  const handlePlay = () => {
    if (isActive) {
      togglePlay();
    } else {
      playTrack(track, () => onPlay?.(track.id));
    }
  };

  const handleVote = (direction) => {
    if (!currentUser) return;
    onVote?.(track.id, direction);
  };

  return (
    <div className="animate-rise rounded-2xl border border-ink-600/60 bg-ink-800/60 shadow-panel">
      <div className="flex gap-4 p-5">
        <button
          type="button"
          onClick={handlePlay}
          className="group relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl"
          style={{ backgroundColor: `${track.coverColor}22` }}
          aria-label={playing ? `Pause ${track.title}` : `Play ${track.title}`}
        >
          <span
            className="absolute inset-0 opacity-30 transition-opacity group-hover:opacity-50"
            style={{ background: `linear-gradient(135deg, ${track.coverColor}, transparent)` }}
          />
          {playing ? (
            <Pause className="relative h-6 w-6 text-bone-100" fill="currentColor" />
          ) : (
            <Play className="relative ml-0.5 h-6 w-6 text-bone-100" fill="currentColor" />
          )}
          {isActive && <Equalizer active={isPlaying} className="absolute bottom-2 right-2" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate font-display text-lg font-semibold text-bone-100">{track.title}</h3>
              <div className="mt-0.5 flex items-center gap-1.5 text-sm text-bone-300">
                {artist?.name ?? 'Unknown artist'}
                {artist?.verified && <ShieldCheck className="h-3.5 w-3.5 text-tuner-500" />}
              </div>
            </div>
            {track.boosted && <Badge tone="amber">Boosted</Badge>}
            {track.status === 'flagged' && <Badge tone="danger"><Flag className="h-3 w-3" /> Flagged</Badge>}
            {track.status === 'pending' && <Badge tone="default">In review</Badge>}
          </div>

          <p className="mt-2 line-clamp-2 text-sm text-bone-300">{track.description}</p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {track.tags.map((tag) => (
              <Badge key={tag}>#{tag}</Badge>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-5 text-sm text-bone-300">
            <div className="flex items-center rounded-full border border-ink-600 bg-ink-700/60">
              <button
                type="button"
                onClick={() => handleVote('up')}
                disabled={!currentUser}
                className={clsx(
                  'flex items-center gap-1 rounded-l-full px-3 py-1.5 hover:bg-tuner-500/15 disabled:cursor-not-allowed',
                  track.myVote === 'up' && 'bg-tuner-500/20 text-tuner-500'
                )}
              >
                <ArrowBigUp className="h-4 w-4" />
                {track.upvotes}
              </button>
              <span className="h-4 w-px bg-ink-600" />
              <button
                type="button"
                onClick={() => handleVote('down')}
                disabled={!currentUser}
                className={clsx(
                  'flex items-center gap-1 rounded-r-full px-3 py-1.5 hover:bg-flag-500/15 disabled:cursor-not-allowed',
                  track.myVote === 'down' && 'bg-flag-500/20 text-flag-500'
                )}
              >
                <ArrowBigDown className="h-4 w-4" />
                {track.downvotes}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowComments((v) => !v)}
              className="flex items-center gap-1.5 hover:text-amber-400"
            >
              <MessageCircle className="h-4 w-4" />
              {commentCount} {commentCount === 1 ? 'comment' : 'comments'}
            </button>

            <span className="ml-auto font-mono text-xs">{track.plays.toLocaleString()} plays</span>
          </div>
        </div>
      </div>

      {showComments && (
        <div className="border-t border-ink-600/60 px-5 py-4">
          <CommentSection trackId={track.id} />
        </div>
      )}
    </div>
  );
}
