import { Link, NavLink } from 'react-router-dom';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import Equalizer from '../player/Equalizer';
import { Button } from '../ui/Primitives';
import { useApp } from '../../lib/AppContext';

const links = [
  { to: '/#how', label: 'How it works' },
  { to: '/#community', label: 'Community' },
  { to: '/#gamification', label: 'Points' },
];

export default function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const { currentUser } = useApp();

  const dashboardPath = currentUser
    ? currentUser.role === 'admin'
      ? '/admin'
      : currentUser.role === 'artist'
      ? '/artist'
      : '/dashboard'
    : '/login';

  return (
    <header className="sticky top-0 z-50 border-b border-ink-600/60 bg-ink-950/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold">
          <Equalizer active />
          v1<span className="text-amber-500">drop</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a key={l.to} href={l.to} className="text-sm text-bone-300 hover:text-bone-100">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {currentUser ? (
            <Button as={Link} to={dashboardPath} size="sm">
              Go to dashboard
            </Button>
          ) : (
            <>
              <Button as={Link} to="/login" variant="ghost" size="sm">
                Log in
              </Button>
              <Button as={Link} to="/signup" size="sm">
                Join v1drop
              </Button>
            </>
          )}
        </div>

        <button className="md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-ink-600/60 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {links.map((l) => (
              <a key={l.to} href={l.to} onClick={() => setOpen(false)} className="text-sm text-bone-300">
                {l.label}
              </a>
            ))}
            <div className="mt-2 flex gap-3">
              {currentUser ? (
                <Button as={Link} to={dashboardPath} size="sm" className="flex-1">
                  Dashboard
                </Button>
              ) : (
                <>
                  <Button as={Link} to="/login" variant="ghost" size="sm" className="flex-1">
                    Log in
                  </Button>
                  <Button as={Link} to="/signup" size="sm" className="flex-1">
                    Join
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
