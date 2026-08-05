import { prisma } from '../config/prisma.js';

const ARTIST_SELECT = {
  select: {
    id: true,
    name: true,
    avatarColor: true,
    verified: true,
  },
};

export const TrackModel = {
  create(data) {
    return prisma.track.create({ data, include: { artist: ARTIST_SELECT } });
  },

  findById(id) {
    return prisma.track.findUnique({ where: { id }, include: { artist: ARTIST_SELECT } });
  },

  update(id, data) {
    return prisma.track.update({ where: { id }, data, include: { artist: ARTIST_SELECT } });
  },

  delete(id) {
    return prisma.track.delete({ where: { id } });
  },

  incrementPlays(id) {
    return prisma.track.update({ where: { id }, data: { plays: { increment: 1 } } });
  },

  list({ status, search, artistId, sort = 'new' } = {}) {
    const orderBy =
      sort === 'plays' ? { plays: 'desc' } : sort === 'oldest' ? { createdAt: 'asc' } : { createdAt: 'desc' };

    return prisma.track.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(artistId ? { artistId } : {}),
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: 'insensitive' } },
                { tags: { has: search.toLowerCase() } },
              ],
            }
          : {}),
      },
      include: {
        artist: ARTIST_SELECT,
        _count: { select: { comments: true, votes: true } },
      },
      orderBy,
    });
  },

  countByStatus() {
    return prisma.track.groupBy({ by: ['status'], _count: { _all: true } });
  },
};
