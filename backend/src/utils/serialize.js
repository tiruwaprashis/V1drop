// The frontend mock layer (and every page built against it) speaks lowercase
// enum strings: role 'user'|'artist'|'admin', track status
// 'pending'|'approved'|'flagged', vote 'up'|'down', ledger type 'earn'|'spend'.
// Prisma/Postgres store the same values uppercase (enum constraint). These
// helpers are the single place that bridges the two, so controllers never
// leak raw DB enum casing to the client.

export function serializeUser(user) {
  if (!user) return null;
  const { passwordHash, role, ...rest } = user;
  return { ...rest, role: role.toLowerCase() };
}

export function serializeArtistSummary(artist) {
  if (!artist) return null;
  return { id: artist.id, name: artist.name, avatarColor: artist.avatarColor, verified: artist.verified };
}

export function serializeTrack(track, extra = {}) {
  return {
    id: track.id,
    artistId: track.artistId,
    artist: track.artist ? serializeArtistSummary(track.artist) : undefined,
    title: track.title,
    description: track.description,
    lyrics: track.lyrics,
    tags: track.tags,
    audioUrl: track.audioUrl,
    coverColor: track.coverColor,
    duration: track.duration,
    plays: track.plays,
    status: track.status.toLowerCase(),
    boosted: track.boosted,
    createdAt: track.createdAt,
    commentCount: track._count?.comments,
    upvotes: 0,
    downvotes: 0,
    ...extra,
  };
}

export function serializeComment(comment) {
  return {
    id: comment.id,
    trackId: comment.trackId,
    userId: comment.userId,
    user: comment.user ? serializeArtistSummary(comment.user) : undefined,
    text: comment.text,
    constructive: comment.constructive,
    boosted: comment.boosted,
    createdAt: comment.createdAt,
  };
}

export function serializeLedgerEntry(entry) {
  return {
    id: entry.id,
    userId: entry.userId,
    user: entry.user ? serializeArtistSummary(entry.user) : undefined,
    type: entry.type.toLowerCase(),
    amount: entry.amount,
    reason: entry.reason,
    createdAt: entry.createdAt,
  };
}
