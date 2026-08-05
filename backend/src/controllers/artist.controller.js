import { TrackModel } from '../models/track.model.js';
import { VoteModel } from '../models/vote.model.js';
import { LedgerModel } from '../models/ledger.model.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { serializeTrack, serializeLedgerEntry } from '../utils/serialize.js';

export const getMyTracks = asyncHandler(async (req, res) => {
  const tracks = await TrackModel.list({ artistId: req.user.id, sort: 'new' });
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

export const getWallet = asyncHandler(async (req, res) => {
  const ledger = await LedgerModel.listForUser(req.user.id);
  ok(res, { balance: req.user.points, ledger: ledger.map(serializeLedgerEntry) });
});
