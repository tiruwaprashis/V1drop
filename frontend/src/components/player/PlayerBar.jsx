import { Play, Pause, Volume2 } from 'lucide-react';
import { usePlayer } from '../../lib/PlayerContext';
import Equalizer from './Equalizer';
import { Avatar } from '../ui/Primitives';

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60)
    .toString()
    .padStart(2, '0');
  return `${m}:${s}`;
}

export default function PlayerBar() {
  const { currentTrack, isPlaying, progress, duration, volume, togglePlay, seek, changeVolume } = usePlayer();

  if (!currentTrack) return null;

  const artist = currentTrack.artist;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-600/60 bg-ink-900/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
        <div className="flex w-48 min-w-0 items-center gap-3 sm:w-64">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: `${currentTrack.coverColor}22` }}
          >
            <Equalizer active={isPlaying} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-bone-100">{currentTrack.title}</p>
            <p className="truncate text-xs text-bone-300">{artist?.name ?? 'Unknown artist'}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={togglePlay}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-500 text-ink-950 hover:bg-amber-400"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <Pause className="h-4 w-4" fill="currentColor" /> : <Play className="ml-0.5 h-4 w-4" fill="currentColor" />}
        </button>

        <div className="hidden flex-1 items-center gap-3 sm:flex">
          <span className="w-10 shrink-0 text-right font-mono text-xs text-bone-300">{formatTime(progress)}</span>
          <input
            type="range"
            className="scrub w-full"
            min={0}
            max={duration || currentTrack.duration || 0}
            value={progress}
            onChange={(e) => seek(Number(e.target.value))}
          />
          <span className="w-10 shrink-0 font-mono text-xs text-bone-300">{formatTime(duration || currentTrack.duration)}</span>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Volume2 className="h-4 w-4 text-bone-300" />
          <input
            type="range"
            className="scrub w-24"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => changeVolume(Number(e.target.value))}
          />
        </div>

        {artist && <Avatar name={artist.name} color={artist.avatarColor} size="sm" />}
      </div>
    </div>
  );
}
