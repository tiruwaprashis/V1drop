import { UserModel } from '../models/user.model.js';
import { RefreshTokenModel } from '../models/refreshToken.model.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { signAccessToken, generateRefreshToken, hashToken } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, created } from '../utils/apiResponse.js';
import { env } from '../config/env.js';

const REFRESH_COOKIE = 'v1drop_refresh';

function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: 'lax',
    maxAge: env.jwt.refreshExpiresInDays * 24 * 60 * 60 * 1000,
    path: '/api/auth',
  };
}

async function issueSession(res, user) {
  const accessToken = signAccessToken(user);
  const { token: refreshToken, tokenHash, expiresAt } = generateRefreshToken();
  await RefreshTokenModel.create({ userId: user.id, tokenHash, expiresAt });
  res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions());
  return accessToken;
}

export const signup = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await UserModel.findByEmail(email);
  if (existing) throw AppError.conflict('An account with that email already exists.');

  const passwordHash = await hashPassword(password);
  const user = await UserModel.create({
    name,
    email,
    passwordHash,
    role, // USER or ARTIST only — enforced by the zod schema
    points: role === 'USER' ? 20 : 0, // small welcome bonus for listeners
  });

  const accessToken = await issueSession(res, user);
  created(res, { user: UserModel.toPublic(user), accessToken });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await UserModel.findByEmail(email);
  if (!user) throw AppError.unauthorized('Invalid email or password.');

  const validPassword = await comparePassword(password, user.passwordHash);
  if (!validPassword) throw AppError.unauthorized('Invalid email or password.');

  const accessToken = await issueSession(res, user);
  ok(res, { user: UserModel.toPublic(user), accessToken });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) throw AppError.unauthorized('No refresh session found.');

  const tokenHash = hashToken(token);
  const stored = await RefreshTokenModel.findByHash(tokenHash);

  if (!stored || stored.revoked || stored.expiresAt < new Date()) {
    // Reuse of a revoked/expired token is treated as a possible theft attempt —
    // proactively kill every session for this user if we can identify them.
    if (stored) await RefreshTokenModel.revokeAllForUser(stored.userId);
    res.clearCookie(REFRESH_COOKIE, { path: '/api/auth' });
    throw AppError.unauthorized('Session expired. Please log in again.');
  }

  // Rotate: revoke the used token and issue a brand new pair.
  await RefreshTokenModel.revoke(stored.id);
  const user = await UserModel.findById(stored.userId);
  if (!user) throw AppError.unauthorized('Account no longer exists.');

  const accessToken = await issueSession(res, user);
  ok(res, { user: UserModel.toPublic(user), accessToken });
});

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (token) await RefreshTokenModel.revokeByHash(hashToken(token));
  res.clearCookie(REFRESH_COOKIE, { path: '/api/auth' });
  ok(res, { loggedOut: true });
});

export const me = asyncHandler(async (req, res) => {
  ok(res, { user: UserModel.toPublic(req.user) });
});
