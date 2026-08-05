import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { UserPlus, Headphones, Music4 } from 'lucide-react';
import clsx from 'clsx';
import PublicNavbar from '../components/layout/PublicNavbar';
import { Button } from '../components/ui/Primitives';
import { useApp } from '../lib/AppContext';

export default function Signup() {
  const { signup } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [role, setRole] = useState(searchParams.get('role') === 'artist' ? 'artist' : 'user');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password should be at least 6 characters.');
      return;
    }
    setLoading(true);
    const result = await signup({ name, email, password, role });
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate(role === 'artist' ? '/artist' : '/dashboard');
  };

  return (
    <div className="min-h-screen">
      <PublicNavbar />
      <div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:px-6">
        <h1 className="font-display text-3xl font-bold">Join v1drop</h1>
        <p className="mt-2 text-sm text-bone-300">Choose how you want to show up in the community.</p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole('user')}
            className={clsx(
              'rounded-2xl border p-4 text-left transition-colors',
              role === 'user' ? 'border-amber-500 bg-amber-500/10' : 'border-ink-600 bg-ink-800/40 hover:border-ink-500'
            )}
          >
            <Headphones className={clsx('h-5 w-5', role === 'user' ? 'text-amber-400' : 'text-bone-300')} />
            <p className="mt-2 font-display text-sm font-semibold">Listener</p>
            <p className="mt-1 text-xs text-bone-300">Stream, vote, review, earn points.</p>
          </button>
          <button
            type="button"
            onClick={() => setRole('artist')}
            className={clsx(
              'rounded-2xl border p-4 text-left transition-colors',
              role === 'artist' ? 'border-amber-500 bg-amber-500/10' : 'border-ink-600 bg-ink-800/40 hover:border-ink-500'
            )}
          >
            <Music4 className={clsx('h-5 w-5', role === 'artist' ? 'text-amber-400' : 'text-bone-300')} />
            <p className="mt-2 font-display text-sm font-semibold">Artist</p>
            <p className="mt-1 text-xs text-bone-300">Upload tracks, get reviewed, build a following.</p>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-bone-300">Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name or artist alias"
              className="w-full rounded-xl border border-ink-600 bg-ink-900/60 px-4 py-3 text-sm text-bone-100 placeholder:text-bone-300/50 focus:border-amber-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-bone-300">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-ink-600 bg-ink-900/60 px-4 py-3 text-sm text-bone-100 placeholder:text-bone-300/50 focus:border-amber-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-bone-300">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-xl border border-ink-600 bg-ink-900/60 px-4 py-3 text-sm text-bone-100 placeholder:text-bone-300/50 focus:border-amber-500"
            />
          </div>
          {error && <p className="rounded-lg bg-flag-500/10 px-3 py-2 text-sm text-flag-500">{error}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            <UserPlus className="h-4 w-4" /> {loading ? 'Creating account...' : `Create ${role === 'artist' ? 'artist' : 'listener'} account`}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-bone-300">
          Already on v1drop? <Link to="/login" className="text-amber-400 hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}
