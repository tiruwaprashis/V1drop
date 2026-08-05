import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { request, ApiError } from './api';

const AppContext = createContext(null);

export const REVIEW_BOOST_COST = 25; // keep in sync with backend src/utils/points.js

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const tokenRef = useRef(null);

  // Core request helper: attaches the current access token, and if a call
  // comes back 401, silently tries the refresh-token cookie once before
  // giving up (keeps the user logged in across access-token expiry).
  const apiRequest = useCallback(async (path, opts = {}) => {
    try {
      return await request(path, { ...opts, token: tokenRef.current });
    } catch (err) {
      const isAuthCall = path.startsWith('/auth/login') || path.startsWith('/auth/signup') || path.startsWith('/auth/refresh');
      if (err instanceof ApiError && err.status === 401 && !isAuthCall) {
        try {
          const refreshed = await request('/auth/refresh', { method: 'POST' });
          tokenRef.current = refreshed.accessToken;
          setCurrentUser(refreshed.user);
          return await request(path, { ...opts, token: refreshed.accessToken });
        } catch {
          tokenRef.current = null;
          setCurrentUser(null);
        }
      }
      throw err;
    }
  }, []);

  // On first load, try to silently resume a session from the refresh cookie.
  useEffect(() => {
    (async () => {
      try {
        const data = await request('/auth/refresh', { method: 'POST' });
        tokenRef.current = data.accessToken;
        setCurrentUser(data.user);
      } catch {
        // no existing session — that's fine, user just sees the public site
      } finally {
        setAuthLoading(false);
      }
    })();
  }, []);

  const refreshMe = useCallback(async () => {
    try {
      const data = await apiRequest('/auth/me');
      setCurrentUser(data.user);
    } catch {
      // ignore — non-critical background refresh
    }
  }, [apiRequest]);

  const login = useCallback(async (email, password) => {
    try {
      const data = await request('/auth/login', { method: 'POST', body: { email, password } });
      tokenRef.current = data.accessToken;
      setCurrentUser(data.user);
      return { ok: true, profile: data.user };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }, []);

  const signup = useCallback(async ({ name, email, password, role }) => {
    try {
      const data = await request('/auth/signup', { method: 'POST', body: { name, email, password, role } });
      tokenRef.current = data.accessToken;
      setCurrentUser(data.user);
      return { ok: true, profile: data.user };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // ignore network errors on logout — clear local state regardless
    }
    tokenRef.current = null;
    setCurrentUser(null);
  }, [apiRequest]);

  // Convenience wrappers shared across pages so components don't repeat paths.
  const voteTrack = useCallback((trackId, type) => apiRequest(`/tracks/${trackId}/vote`, { method: 'POST', body: { type } }), [apiRequest]);
  const registerPlay = useCallback((trackId) => apiRequest(`/tracks/${trackId}/play`, { method: 'POST' }), [apiRequest]);
  const addComment = useCallback((trackId, text) => apiRequest(`/tracks/${trackId}/comments`, { method: 'POST', body: { text } }), [apiRequest]);
  const boostComment = useCallback((commentId) => apiRequest(`/comments/${commentId}/boost`, { method: 'POST' }), [apiRequest]);
  const addTrack = useCallback((payload) => apiRequest('/tracks', { method: 'POST', body: payload }), [apiRequest]);
  const verifyArtist = useCallback((userId, verified) => apiRequest(`/admin/users/${userId}/verify`, { method: 'PATCH', body: { verified } }), [apiRequest]);
  const moderateTrack = useCallback((trackId, status) => apiRequest(`/admin/tracks/${trackId}/status`, { method: 'PATCH', body: { status } }), [apiRequest]);
  const adjustPoints = useCallback(
    (userId, amount, reason) => apiRequest(`/admin/users/${userId}/points`, { method: 'PATCH', body: { amount, reason } }),
    [apiRequest]
  );

  const value = {
    currentUser,
    authLoading,
    apiRequest,
    login,
    signup,
    logout,
    refreshMe,
    voteTrack,
    registerPlay,
    addComment,
    boostComment,
    addTrack,
    verifyArtist,
    moderateTrack,
    adjustPoints,
    REVIEW_BOOST_COST,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
