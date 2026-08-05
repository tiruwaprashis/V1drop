import { LedgerModel } from '../models/ledger.model.js';
import { UserModel } from '../models/user.model.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { serializeLedgerEntry } from '../utils/serialize.js';

export const getWallet = asyncHandler(async (req, res) => {
  const ledger = await LedgerModel.listForUser(req.user.id);
  ok(res, { balance: req.user.points, ledger: ledger.map(serializeLedgerEntry) });
});

export const getProfile = asyncHandler(async (req, res) => {
  ok(res, UserModel.toPublic(req.user));
});
