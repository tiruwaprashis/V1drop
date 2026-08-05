import { prisma } from '../config/prisma.js';
import { serializeUser } from '../utils/serialize.js';

const PUBLIC_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  bio: true,
  avatarColor: true,
  verified: true,
  points: true,
  createdAt: true,
  updatedAt: true,
};

export const UserModel = {
  findByEmail(email) {
    return prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  },

  findById(id) {
    return prisma.user.findUnique({ where: { id } });
  },

  findPublicById(id) {
    return prisma.user
      .findUnique({ where: { id }, select: PUBLIC_SELECT })
      .then((u) => (u ? { ...u, role: u.role.toLowerCase() } : null));
  },

  create(data) {
    return prisma.user.create({ data: { ...data, email: data.email.toLowerCase() } });
  },

  update(id, data) {
    return prisma.user.update({ where: { id }, data });
  },

  incrementPoints(id, amount) {
    // amount may be negative (spend). Guard against going below zero at the DB layer.
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id } });
      const nextPoints = Math.max(0, user.points + amount);
      return tx.user.update({ where: { id }, data: { points: nextPoints } });
    });
  },

  list({ role, search } = {}) {
    return prisma.user
      .findMany({
        where: {
          ...(role ? { role } : {}),
          ...(search
            ? {
                OR: [
                  { name: { contains: search, mode: 'insensitive' } },
                  { email: { contains: search, mode: 'insensitive' } },
                ],
              }
            : {}),
        },
        select: PUBLIC_SELECT,
        orderBy: { createdAt: 'desc' },
      })
      .then((rows) => rows.map((u) => ({ ...u, role: u.role.toLowerCase() })));
  },

  toPublic(user) {
    return serializeUser(user);
  },
};
