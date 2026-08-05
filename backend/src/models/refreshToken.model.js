import { prisma } from '../config/prisma.js';

export const RefreshTokenModel = {
  create({ userId, tokenHash, expiresAt }) {
    return prisma.refreshToken.create({ data: { userId, tokenHash, expiresAt } });
  },

  findByHash(tokenHash) {
    return prisma.refreshToken.findUnique({ where: { tokenHash } });
  },

  revoke(id) {
    return prisma.refreshToken.update({ where: { id }, data: { revoked: true } });
  },

  revokeByHash(tokenHash) {
    return prisma.refreshToken.updateMany({ where: { tokenHash }, data: { revoked: true } });
  },

  revokeAllForUser(userId) {
    return prisma.refreshToken.updateMany({ where: { userId, revoked: false }, data: { revoked: true } });
  },
};
