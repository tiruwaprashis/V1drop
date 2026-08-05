import { prisma } from '../config/prisma.js';

export const ReportModel = {
  create({ type, message }) {
    return prisma.activityReport.create({ data: { type, message } });
  },

  listRecent(limit = 20) {
    return prisma.activityReport.findMany({ take: limit, orderBy: { createdAt: 'desc' } });
  },
};
