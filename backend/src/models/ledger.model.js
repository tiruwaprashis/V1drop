import { prisma } from '../config/prisma.js';

export const LedgerModel = {
  create({ userId, type, amount, reason }) {
    return prisma.pointsLedger.create({ data: { userId, type, amount, reason } });
  },

  listForUser(userId) {
    return prisma.pointsLedger.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  },

  listRecent(limit = 20) {
    return prisma.pointsLedger.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, name: true, avatarColor: true } } },
    });
  },

  async totals() {
    const [earned, spent] = await Promise.all([
      prisma.pointsLedger.aggregate({ where: { type: 'EARN' }, _sum: { amount: true } }),
      prisma.pointsLedger.aggregate({ where: { type: 'SPEND' }, _sum: { amount: true } }),
    ]);
    return {
      totalIssued: earned._sum.amount || 0,
      totalSpent: Math.abs(spent._sum.amount || 0),
    };
  },
};
