import { Routes, Route } from 'react-router-dom';
import { AppProvider } from './lib/AppContext';
import { PlayerProvider } from './lib/PlayerContext';
import PlayerBar from './components/player/PlayerBar';
import ProtectedRoute from './components/layout/ProtectedRoute';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import NotFound from './pages/NotFound';

import UserFeed from './pages/user/Feed';
import UserWallet from './pages/user/Wallet';

import ArtistTracks from './pages/artist/MyTracks';
import ArtistUpload from './pages/artist/Upload';
import ArtistWallet from './pages/artist/Wallet';

import AdminOverview from './pages/admin/Overview';
import AdminVerification from './pages/admin/Verification';
import AdminModeration from './pages/admin/Moderation';
import AdminDirectory from './pages/admin/Directory';
import AdminEconomy from './pages/admin/Economy';

export default function App() {
  return (
    <AppProvider>
      <PlayerProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute roles={['user']}>
                <UserFeed />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/wallet"
            element={
              <ProtectedRoute roles={['user']}>
                <UserWallet />
              </ProtectedRoute>
            }
          />

          <Route
            path="/artist"
            element={
              <ProtectedRoute roles={['artist']}>
                <ArtistTracks />
              </ProtectedRoute>
            }
          />
          <Route
            path="/artist/upload"
            element={
              <ProtectedRoute roles={['artist']}>
                <ArtistUpload />
              </ProtectedRoute>
            }
          />
          <Route
            path="/artist/wallet"
            element={
              <ProtectedRoute roles={['artist']}>
                <ArtistWallet />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminOverview />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/verification"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminVerification />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/moderation"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminModeration />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/directory"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminDirectory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/economy"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminEconomy />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
        <PlayerBar />
      </PlayerProvider>
    </AppProvider>
  );
}
