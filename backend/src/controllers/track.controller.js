import { TrackModel } from '../models/track.model.js';
import { VoteModel } from '../models/vote.model.js';
import { CommentModel } from '../models/comment.model.js';
import { LedgerModel } from '../models/ledger.model.js';
import { UserModel } from '../models/user.model.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, created, noContent } from '../utils/apiResponse.js';
import { pointsForComment, isConstructive, REVIEW_BOOST_COST } from '../utils/points.js';
import { serializeTrack, serializeComment } from '../utils/serialize.js';
import { prisma } from '../config/prisma.js';
import { uploadTrackAudio } from '../utils/supabaseStorage.js';

function shapeTrack(track, voteCounts, myVote) {
  return serializeTrack(track, {
    upvotes: voteCounts?.upvotes ?? 0,
    downvotes: voteCounts?.downvotes ?? 0,
    myVote: myVote ? myVote.toLowerCase() : null,
  });
}

// GET /api/tracks — public feed. Anonymous & listeners only ever see APPROVED
// tracks; an artist additionally sees their own PENDING/FLAGGED tracks; an
// admin can pass any status filter.
export const listTracks = asyncHandler(async (req, res) => {
  const { status, search, sort, artistId } = req.query;
  const requester = req.user;

  let effectiveStatus = status;
  if (!requester || requester.role === 'USER') {
    effectiveStatus = 'APPROVED';
  } else if (requester.role === 'ARTIST' && !artistId) {
    // default artist feed view (no explicit artistId filter) still only shows approved
    // tracks in the *public* feed; their own dashboard hits /api/artist/tracks instead.
    effectiveStatus = status || 'APPROVED';
  }

  const tracks = await TrackModel.list({ status: effectiveStatus, search, sort, artistId });
  const voteMap = await VoteModel.countsForTracks(tracks.map((t) => t.id));

  let myVotes = {};
  if (requester) {
    const rows = await prisma.vote.findMany({
      where: { userId: requester.id, trackId: { in: tracks.map((t) => t.id) } },
    });
    myVotes = Object.fromEntries(rows.map((v) => [v.trackId, v.type]));
  }

  ok(
    res,
    tracks.map((t) => shapeTrack(t, voteMap[t.id], myVotes[t.id]))
  );
});

export const getTrack = asyncHandler(async (req, res) => {
  const track = await TrackModel.findById(req.params.id);
  if (!track) throw AppError.notFound('Track not found.');

  const requester = req.user;
  const isOwnerOrAdmin = requester && (requester.id === track.artistId || requester.role === 'ADMIN');
  if (track.status !== 'APPROVED' && !isOwnerOrAdmin) {
    throw AppError.notFound('Track not found.');
  }

  const voteCounts = await VoteModel.countsForTrack(track.id);
  const myVote = requester ? (await VoteModel.findOne(track.id, requester.id))?.type ?? null : null;

  ok(res, shapeTrack(track, voteCounts, myVote));
});

// POST /api/tracks — ARTIST only. New tracks start PENDING and wait for admin review.
export const createTrack = asyncHandler(async (req, res) => {
  let payload = req.body || {};

  if (req.file) {
    const uploadResult = await uploadTrackAudio(req.file, req.user.id);
    payload = {
      ...payload,
      audioUrl: uploadResult.url,
    };
  }

  if (!payload.audioUrl) {
    throw AppError.badRequest('An audio file upload is required.');
  }

  // Normalize tags: Prisma expects `tags` as a String[]; the client may send
  // a comma-separated string (from FormData). Convert to an array here.
  let tagsArray = [];
  if (payload.tags) {
    if (Array.isArray(payload.tags)) {
      tagsArray = payload.tags.map((t) => String(t).trim()).filter(Boolean);
    } else {
      tagsArray = String(payload.tags)
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
    }
  }

  const track = await TrackModel.create({
    ...payload,
    title: payload.title || 'Untitled Track',
    artistId: req.user.id,
    status: 'PENDING',
    tags: tagsArray,
  });
  created(res, shapeTrack(track, { upvotes: 0, downvotes: 0 }, null));
});

export const updateTrack = asyncHandler(async (req, res) => {
  const track = await TrackModel.findById(req.params.id);
  if (!track) throw AppError.notFound('Track not found.');

  // Ownership already enforced by requireOwnerOrAdmin middleware upstream,
  // but re-check here for defense in depth.
  if (req.user.role !== 'ADMIN' && track.artistId !== req.user.id) {
    throw AppError.forbidden('You can only edit your own tracks.');
  }

  const updated = await TrackModel.update(req.params.id, req.body);
  const voteCounts = await VoteModel.countsForTrack(updated.id);
  ok(res, shapeTrack(updated, voteCounts, null));
});

export const deleteTrack = asyncHandler(async (req, res) => {
  const track = await TrackModel.findById(req.params.id);
  if (!track) throw AppError.notFound('Track not found.');
  if (req.user.role !== 'ADMIN' && track.artistId !== req.user.id) {
    throw AppError.forbidden('You can only delete your own tracks.');
  }
  await TrackModel.delete(req.params.id);
  noContent(res);
});

export const registerPlay = asyncHandler(async (req, res) => {
  const track = await TrackModel.findById(req.params.id);
  if (!track || track.status !== 'APPROVED') throw AppError.notFound('Track not found.');
  const updated = await TrackModel.incrementPlays(track.id);
  ok(res, { plays: updated.plays });
});

// POST /api/tracks/:id/vote — any authenticated member, one vote per track (upsert).
export const voteTrack = asyncHandler(async (req, res) => {
  const track = await TrackModel.findById(req.params.id);
  if (!track || track.status !== 'APPROVED') throw AppError.notFound('Track not found.');

  await VoteModel.upsert(track.id, req.user.id, req.body.type);
  const voteCounts = await VoteModel.countsForTrack(track.id);
  ok(res, voteCounts);
});

export const listComments = asyncHandler(async (req, res) => {
  const track = await TrackModel.findById(req.params.id);
  if (!track) throw AppError.notFound('Track not found.');
  const comments = await CommentModel.listForTrack(track.id);
  ok(res, comments.map(serializeComment));
});

// POST /api/tracks/:id/comments — leaving a review earns points automatically,
// scaled by how substantive the review is.
export const addComment = asyncHandler(async (req, res) => {
  const track = await TrackModel.findById(req.params.id);
  if (!track || track.status !== 'APPROVED') throw AppError.notFound('Track not found.');

  const constructive = isConstructive(req.body.text);
  const comment = await CommentModel.create({
    trackId: track.id,
    userId: req.user.id,
    text: req.body.text,
    constructive,
  });

  const pointsAwarded = pointsForComment(req.body.text);
  await UserModel.incrementPoints(req.user.id, pointsAwarded);
  await LedgerModel.create({
    userId: req.user.id,
    type: 'EARN',
    amount: pointsAwarded,
    reason: constructive ? `Constructive review on "${track.title}"` : `Left a review on "${track.title}"`,
  });

  created(res, { comment: serializeComment(comment), pointsAwarded });
});

// POST /api/comments/:id/boost — spend points to pin your own review to the top.
export const boostComment = asyncHandler(async (req, res) => {
  const comment = await CommentModel.findById(req.params.id);
  if (!comment) throw AppError.notFound('Comment not found.');
  if (comment.userId !== req.user.id) throw AppError.forbidden('You can only boost your own review.');
  if (comment.boosted) throw AppError.badRequest('This review is already pinned.');

  const user = await UserModel.findById(req.user.id);
  if (user.points < REVIEW_BOOST_COST) {
    throw AppError.badRequest(`You need ${REVIEW_BOOST_COST} points to pin a review.`);
  }

  await UserModel.incrementPoints(req.user.id, -REVIEW_BOOST_COST);
  await LedgerModel.create({
    userId: req.user.id,
    type: 'SPEND',
    amount: -REVIEW_BOOST_COST,
    reason: 'Boosted feedback placement',
  });
  const updated = await CommentModel.setBoosted(comment.id, true);
  ok(res, serializeComment(updated));
});
