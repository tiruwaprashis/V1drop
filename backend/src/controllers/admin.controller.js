import { UserModel } from '../models/user.model.js';
import { TrackModel } from '../models/track.model.js';
import { VoteModel } from '../models/vote.model.js';
import { LedgerModel } from '../models/ledger.model.js';
import { ReportModel } from '../models/report.model.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { serializeTrack, serializeLedgerEntry } from '../utils/serialize.js';
import { prisma } from '../config/prisma.js';

export const listUsers = asyncHandler(async (req, res) => {
  const { role, search } = req.query;
  const users = await UserModel.list({ role, search });
  ok(res, users);
});

export const verifyArtist = asyncHandler(async (req, res) => {
  const target = await UserModel.findById(req.params.id);
  if (!target) throw AppError.notFound('User not found.');
  if (target.role !== 'ARTIST') throw AppError.badRequest('Only artist accounts can be verified.');

  const updated = await UserModel.update(target.id, { verified: req.body.verified });

  if (req.body.verified) {
    await ReportModel.create({ type: 'system', message: `${target.name} was verified as a genuine artist.` });
  }

  ok(res, UserModel.toPublic(updated));
});

export const adjustPoints = asyncHandler(async (req, res) => {
  const target = await UserModel.findById(req.params.id);
  if (!target) throw AppError.notFound('User not found.');

  const { amount, reason } = req.body;
  const updated = await UserModel.incrementPoints(target.id, amount);
  await LedgerModel.create({
    userId: target.id,
    type: amount >= 0 ? 'EARN' : 'SPEND',
    amount,
    reason: reason || (amount >= 0 ? 'Admin credit' : 'Admin deduction'),
  });

  ok(res, UserModel.toPublic(updated));
});

export const listAllTracks = asyncHandler(async (req, res) => {
  const { status, search, artistId, sort } = req.query;
  const tracks = await TrackModel.list({ status, search, artistId, sort });
  const voteMap = await VoteModel.countsForTracks(tracks.map((t) => t.id));

  ok(
    res,
    tracks.map((t) =>
      serializeTrack(t, {
        upvotes: voteMap[t.id]?.upvotes ?? 0,
        downvotes: voteMap[t.id]?.downvotes ?? 0,
      })
    )
  );
});

export const moderateTrack = asyncHandler(async (req, res) => {
  const track = await TrackModel.findById(req.params.id);
  if (!track) throw AppError.notFound('Track not found.');

  const updated = await TrackModel.update(track.id, { status: req.body.status });

  if (req.body.status === 'FLAGGED') {
    await ReportModel.create({ type: 'flag', message: `"${track.title}" was flagged for review.` });
  }

  ok(res, serializeTrack(updated, await VoteModel.countsForTrack(updated.id)));
});

export const getAnalyticsOverview = asyncHandler(async (req, res) => {
  const [artistCount, userCount, commentCount, statusGroups, pointsTotals, totalPointsAgg] = await Promise.all([
    prisma.user.count({ where: { role: 'ARTIST' } }),
    prisma.user.count({ where: { role: 'USER' } }),
    prisma.comment.count(),
    TrackModel.countByStatus(),
    LedgerModel.totals(),
    prisma.user.aggregate({ _sum: { points: true } }),
  ]);

  const topTracks = await prisma.track.findMany({
    take: 6,
    orderBy: { plays: 'desc' },
    select: { id: true, title: true, plays: true },
  });
  const voteMap = await VoteModel.countsForTracks(topTracks.map((t) => t.id));

  ok(res, {
    artistCount,
    listenerCount: userCount,
    commentCount,
    pointsInCirculation: totalPointsAgg._sum.points || 0,
    totalIssued: pointsTotals.totalIssued,
    totalSpent: pointsTotals.totalSpent,
    statusBreakdown: statusGroups.map((g) => ({ status: g.status.toLowerCase(), count: g._count._all })),
    topTracks: topTracks.map((t) => ({ ...t, upvotes: voteMap[t.id]?.upvotes ?? 0 })),
  });
});

export const listReports = asyncHandler(async (req, res) => {
  const reports = await ReportModel.listRecent(30);
  ok(res, reports);
});

export const listRecentLedger = asyncHandler(async (req, res) => {
  const ledger = await LedgerModel.listRecent(20);
  ok(res, ledger.map(serializeLedgerEntry));
});
