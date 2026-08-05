import { useEffect, useState } from 'react';
import { Sparkles, Send, PinIcon } from 'lucide-react';
import { useApp } from '../../lib/AppContext';
import { Avatar, Button, Badge } from '../ui/Primitives';

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

// trackId is all this needs — it fetches/owns its own comment list so
// TrackCard/MyTracks don't need a global comments store.
export default function CommentSection({ trackId }) {
  const { currentUser, apiRequest, addComment, boostComment, refreshMe, REVIEW_BOOST_COST } = useApp();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiRequest(`/tracks/${trackId}/comments`)
      .then((data) => !cancelled && setComments(data))
      .catch(() => !cancelled && setNotice('Could not load reviews.'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [trackId, apiRequest]);

  const sorted = [...comments].sort((a, b) => {
    if (a.boosted !== b.boosted) return a.boosted ? -1 : 1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!draft.trim() || !currentUser) return;
    try {
      const { comment, pointsAwarded } = await addComment(trackId, draft);
      setComments((prev) => [comment, ...prev]);
      setDraft('');
      setNotice(`+${pointsAwarded} points — thanks for the review!`);
      refreshMe();
    } catch (err) {
      setNotice(err.message);
    } finally {
      setTimeout(() => setNotice(''), 3500);
    }
  };

  const handleBoost = async (commentId) => {
    try {
      const updated = await boostComment(commentId);
      setComments((prev) => prev.map((c) => (c.id === commentId ? updated : c)));
      refreshMe();
    } catch (err) {
      setNotice(err.message);
      setTimeout(() => setNotice(''), 3000);
    }
  };

  return (
    <div className="space-y-4">
      {currentUser && (
        <form onSubmit={handleSubmit} className="flex items-start gap-3">
          <Avatar name={currentUser.name} color={currentUser.avatarColor} size="sm" />
          <div className="flex-1">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              placeholder="Share specific, constructive feedback (40+ characters earns bonus points)..."
              className="w-full resize-none rounded-xl border border-ink-600 bg-ink-900/60 px-3.5 py-2.5 text-sm text-bone-100 placeholder:text-bone-300/60 focus:border-amber-500"
            />
            <div className="mt-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs text-bone-300">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                {draft.trim().length}/40 chars for a constructive bonus
              </span>
              <Button type="submit" size="sm" disabled={!draft.trim()}>
                <Send className="h-3.5 w-3.5" /> Post review
              </Button>
            </div>
          </div>
        </form>
      )}

      {notice && <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-400">{notice}</p>}

      <div className="space-y-3">
        {loading && <p className="text-sm text-bone-300">Loading reviews...</p>}
        {!loading && sorted.length === 0 && (
          <p className="text-sm text-bone-300">No reviews yet — be the first to give this artist real feedback.</p>
        )}
        {sorted.map((comment) => (
          <div
            key={comment.id}
            className={`flex gap-3 rounded-xl p-3 ${comment.boosted ? 'border border-amber-500/30 bg-amber-500/5' : ''}`}
          >
            <Avatar name={comment.user?.name ?? '?'} color={comment.user?.avatarColor ?? '#3A4457'} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-bone-100">{comment.user?.name ?? 'Unknown'}</span>
                <span className="text-xs text-bone-300">{timeAgo(comment.createdAt)}</span>
                {comment.constructive && <Badge tone="success">Constructive</Badge>}
                {comment.boosted && (
                  <Badge tone="amber">
                    <PinIcon className="h-3 w-3" /> Pinned
                  </Badge>
                )}
              </div>
              <p className="mt-1 text-sm text-bone-200">{comment.text}</p>
              {currentUser?.id === comment.userId && !comment.boosted && (
                <button
                  type="button"
                  onClick={() => handleBoost(comment.id)}
                  className="mt-1.5 text-xs text-amber-400 hover:underline"
                >
                  Spend {REVIEW_BOOST_COST} pts to pin this review
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
