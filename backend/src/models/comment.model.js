import { prisma } from '../config/prisma.js';

const AUTHOR_SELECT = { select: { id: true, name: true, avatarColor: true, role: true } };

export const CommentModel = {
  create(data) {
    return prisma.comment.create({ data, include: { user: AUTHOR_SELECT } });
  },

  findById(id) {
    return prisma.comment.findUnique({ where: { id }, include: { user: AUTHOR_SELECT } });
  },

  listForTrack(trackId) {
    return prisma.comment.findMany({
      where: { trackId },
      include: { user: AUTHOR_SELECT },
      orderBy: [{ boosted: 'desc' }, { createdAt: 'desc' }],
    });
  },

  setBoosted(id, boosted = true) {
    return prisma.comment.update({ where: { id }, data: { boosted } });
  },
};
