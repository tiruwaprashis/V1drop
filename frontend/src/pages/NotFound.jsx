import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Primitives';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="font-mono text-sm text-amber-500">404</p>
      <h1 className="font-display text-3xl font-bold">This track doesn't exist.</h1>
      <p className="max-w-sm text-bone-300">The page you're looking for isn't in the feed. Let's get you back to the front page.</p>
      <Button as={Link} to="/">Back to v1drop</Button>
    </div>
  );
}
