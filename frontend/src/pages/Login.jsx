import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import { Button } from '../components/ui/Primitives';
import { useApp } from '../lib/AppContext';

const DEMO_ACCOUNTS = [
  { role: 'Listener', email: 'priya@v1drop.io', password: 'user1234' },
  { role: 'Artist', email: 'mira@v1drop.io', password: 'artist123' },
  { role: 'Admin', email: 'admin@v1drop.io', password: 'admin123' },
];

export default function Login() {
  const { login } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    const home = result.profile.role === 'admin' ? '/admin' : result.profile.role === 'artist' ? '/artist' : '/dashboard';
    navigate(home);
  };

  const fillDemo = (acc) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setError('');
  };

  return (
    <div className="min-h-screen">
      <PublicNavbar />
      <div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:px-6">
        <h1 className="font-display text-3xl font-bold">Welcome back</h1>
        <p className="mt-2 text-sm text-bone-300">Log in to reach your feed, uploads, or admin console.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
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
              placeholder="••••••••"
              className="w-full rounded-xl border border-ink-600 bg-ink-900/60 px-4 py-3 text-sm text-bone-100 placeholder:text-bone-300/50 focus:border-amber-500"
            />
          </div>
          {error && <p className="rounded-lg bg-flag-500/10 px-3 py-2 text-sm text-flag-500">{error}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            <LogIn className="h-4 w-4" /> {loading ? 'Signing in...' : 'Log in'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-bone-300">
          New to v1drop? <Link to="/signup" className="text-amber-400 hover:underline">Create an account</Link>
        </p>

        <div className="mt-10 rounded-2xl border border-ink-600/60 bg-ink-800/40 p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-bone-300">Try a demo account</p>
          <div className="mt-3 space-y-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.role}
                type="button"
                onClick={() => fillDemo(acc)}
                className="flex w-full items-center justify-between rounded-lg bg-ink-900/60 px-3 py-2 text-left text-xs hover:bg-ink-700/60"
              >
                <span className="font-semibold text-bone-100">{acc.role}</span>
                <span className="font-mono text-bone-300">{acc.email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
