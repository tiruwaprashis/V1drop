import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  UploadCloud,
  Music4,
  Wallet,
  ShieldCheck,
  Users,
  FlagTriangleRight,
  BarChart3,
  Coins,
  LogOut,
  Home,
} from 'lucide-react';
import { useApp } from '../../lib/AppContext';
import { Avatar, Badge } from '../ui/Primitives';
import Equalizer from '../player/Equalizer';

const NAV = {
  user: [
    { to: '/dashboard', label: 'Community feed', icon: LayoutGrid, end: true },
    { to: '/dashboard/wallet', label: 'Points wallet', icon: Wallet },
  ],
  artist: [
    { to: '/artist', label: 'My tracks', icon: Music4, end: true },
    { to: '/artist/upload', label: 'Upload a track', icon: UploadCloud },
    { to: '/artist/wallet', label: 'Points wallet', icon: Wallet },
  ],
  admin: [
    { to: '/admin', label: 'Overview', icon: BarChart3, end: true },
    { to: '/admin/verification', label: 'Verification', icon: ShieldCheck },
    { to: '/admin/moderation', label: 'Track moderation', icon: FlagTriangleRight },
    { to: '/admin/directory', label: 'User directory', icon: Users },
    { to: '/admin/economy', label: 'Points economy', icon: Coins },
  ],
};

const ROLE_LABEL = { user: 'Listener', artist: 'Artist', admin: 'Admin' };

export default function DashboardShell({ children }) {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();

  if (!currentUser) return null;
  const items = NAV[currentUser.role] || [];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
        <aside className="hidden w-60 shrink-0 md:block">
          <div className="sticky top-6 flex h-[calc(100vh-3rem)] flex-col rounded-2xl border border-ink-600/60 bg-ink-800/60 p-4">
            <Link to="/" className="mb-6 flex items-center gap-2 px-2 font-display text-lg font-bold">
              <Equalizer active />
              v1<span className="text-amber-500">drop</span>
            </Link>

            <nav className="flex-1 space-y-1">
              {items.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                      isActive ? 'bg-amber-500/15 text-amber-400' : 'text-bone-300 hover:bg-ink-700/60 hover:text-bone-100'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </NavLink>
              ))}
            </nav>

            <NavLink
              to="/"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-bone-300 hover:bg-ink-700/60 hover:text-bone-100"
            >
              <Home className="h-4 w-4" /> Public site
            </NavLink>

            <div className="mt-3 flex items-center gap-3 rounded-xl border border-ink-600/60 p-3">
              <Avatar name={currentUser.name} color={currentUser.avatarColor} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-bone-100">{currentUser.name}</p>
                <Badge tone="violet">{ROLE_LABEL[currentUser.role]}</Badge>
              </div>
              <button onClick={handleLogout} aria-label="Log out" className="text-bone-300 hover:text-flag-500">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 pb-28">
          <MobileTopbar items={items} onLogout={handleLogout} />
          {children}
        </main>
      </div>
    </div>
  );
}

function MobileTopbar({ items, onLogout }) {
  return (
    <div className="mb-4 flex items-center gap-2 overflow-x-auto rounded-2xl border border-ink-600/60 bg-ink-800/60 p-2 md:hidden">
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ${
              isActive ? 'bg-amber-500/15 text-amber-400' : 'text-bone-300'
            }`
          }
        >
          <Icon className="h-3.5 w-3.5" />
          {label}
        </NavLink>
      ))}
      <button onClick={onLogout} className="ml-auto shrink-0 rounded-full px-3 py-1.5 text-xs text-flag-500">
        Log out
      </button>
    </div>
  );
}
