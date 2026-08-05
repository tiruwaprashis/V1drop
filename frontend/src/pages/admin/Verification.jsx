import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, ShieldX, ShieldQuestion } from 'lucide-react';
import DashboardShell from '../../components/layout/DashboardShell';
import { Card, Avatar, Badge, Button, EmptyState } from '../../components/ui/Primitives';
import { useApp } from '../../lib/AppContext';

export default function AdminVerification() {
  const { apiRequest, verifyArtist } = useApp();
  const [artists, setArtists] = useState([]);
  const [trackCounts, setTrackCounts] = useState({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [users, tracks] = await Promise.all([
        apiRequest('/admin/users?role=artist'),
        apiRequest('/admin/tracks'),
      ]);
      setArtists(users);
      const counts = {};
      tracks.forEach((t) => {
        counts[t.artistId] = (counts[t.artistId] || 0) + 1;
      });
      setTrackCounts(counts);
    } finally {
      setLoading(false);
    }
  }, [apiRequest]);

  useEffect(() => {
    load();
  }, [load]);

  const handleVerify = async (artistId, verified) => {
    const updated = await verifyArtist(artistId, verified);
    setArtists((prev) => prev.map((a) => (a.id === artistId ? updated : a)));
  };

  return (
    <DashboardShell>
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Creator verification</h1>
      <p className="mt-1 text-sm text-bone-300">Confirm genuine artists and manage their verified badge.</p>

      {loading && <p className="mt-6 text-sm text-bone-300">Loading artists...</p>}

      {!loading && artists.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={ShieldQuestion} title="No artists yet" text="Artist accounts will appear here as they sign up." />
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {artists.map((artist) => (
            <Card key={artist.id} className="flex flex-wrap items-center gap-4 p-5">
              <Avatar name={artist.name} color={artist.avatarColor} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-display text-base font-semibold">{artist.name}</p>
                  {artist.verified ? <Badge tone="success">Verified</Badge> : <Badge>Unverified</Badge>}
                </div>
                <p className="text-sm text-bone-300">{artist.email}</p>
                <p className="mt-1 text-xs text-bone-300/70">
                  {trackCounts[artist.id] || 0} tracks · joined {new Date(artist.createdAt).toLocaleDateString()}
                </p>
                {artist.bio && <p className="mt-2 text-sm text-bone-200">{artist.bio}</p>}
              </div>
              <div className="flex gap-2">
                {artist.verified ? (
                  <Button variant="danger" size="sm" onClick={() => handleVerify(artist.id, false)}>
                    <ShieldX className="h-4 w-4" /> Revoke
                  </Button>
                ) : (
                  <Button variant="success" size="sm" onClick={() => handleVerify(artist.id, true)}>
                    <ShieldCheck className="h-4 w-4" /> Verify
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
