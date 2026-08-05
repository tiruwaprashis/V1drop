import { prisma } from '../config/prisma.js';

export const VoteModel = {
  findOne(trackId, userId) {
    return prisma.vote.findUnique({ where: { trackId_userId: { trackId, userId } } });
  },

  upsert(trackId, userId, type) {
    return prisma.vote.upsert({
      where: { trackId_userId: { trackId, userId } },
      update: { type },
      create: { trackId, userId, type },
    });
  },

  async countsForTrack(trackId) {
    const [upvotes, downvotes] = await Promise.all([
      prisma.vote.count({ where: { trackId, type: 'UP' } }),
      prisma.vote.count({ where: { trackId, type: 'DOWN' } }),
    ]);
    return { upvotes, downvotes };
  },

  async countsForTracks(trackIds) {
    if (trackIds.length === 0) return {};
    const rows = await prisma.vote.groupBy({
      by: ['trackId', 'type'],
      where: { trackId: { in: trackIds } },
      _count: { _all: true },
    });
    const map = Object.fromEntries(trackIds.map((id) => [id, { upvotes: 0, downvotes: 0 }]));
    rows.forEach((row) => {
      map[row.trackId][row.type === 'UP' ? 'upvotes' : 'downvotes'] = row._count._all;
    });
    return map;
  },
};
