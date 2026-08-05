import { Link } from 'react-router-dom';
import { Play, ShieldCheck, Coins, MessageCircle, ArrowBigUp } from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import Equalizer from '../components/player/Equalizer';
import { Button, Badge } from '../components/ui/Primitives';
import { seedTracks, seedProfiles } from '../lib/mockData';

const previewTracks = seedTracks.filter((t) => t.status === 'approved').slice(0, 3);

const steps = [
  { title: 'Artists drop a track', text: 'Upload an .mp3 or .wav with title, lyrics, and tags in minutes.' },
  { title: 'The community listens', text: 'Real listeners stream the track and leave specific, honest reviews.' },
  { title: 'Everyone gets rewarded', text: 'Constructive reviewers earn points; artists get feedback that actually improves the next mix.' },
];

const gamification = [
  { icon: Coins, title: 'Earn points for real feedback', text: 'Reviews with real substance earn more than a quick reaction — length and specificity are rewarded.' },
  { icon: ArrowBigUp, title: 'Vote on what deserves attention', text: 'Upvotes and downvotes surface the tracks worth a second listen.' },
  { icon: ShieldCheck, title: 'Verified creator badges', text: 'Admins verify genuine artists so listeners know who they are supporting.' },
];

export default function Landing() {
  return (
    <div>
      <PublicNavbar />

      <section className="relative overflow-hidden border-b border-ink-600/60">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-28">
          <div className="animate-rise">
            <Badge tone="amber">Now streaming community drops</Badge>
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Where every track meets <span className="text-amber-500">honest ears</span>.
            </h1>
            <p className="mt-6 max-w-lg text-lg text-bone-300">
              v1drop is a listening room for independent artists. Drop your track, get real reviews from real
              listeners, and turn feedback into your next great mix — points included.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button as={Link} to="/signup" size="lg">
                Join as a listener
              </Button>
              <Button as={Link} to="/signup?role=artist" variant="secondary" size="lg">
                Drop your first track
              </Button>
            </div>
            <div className="mt-10 flex items-center gap-3 text-sm text-bone-300">
              <Equalizer active className="h-5" />
              Live feed refreshes as the community listens and reviews, in real time.
            </div>
          </div>

          <div className="animate-rise rounded-2xl border border-ink-600/60 bg-ink-800/50 p-3 shadow-panel [animation-delay:0.1s]">
            <p className="px-3 pb-3 pt-2 text-xs uppercase tracking-widest text-bone-300">Community feed — preview</p>
            <div className="space-y-3">
              {previewTracks.map((track) => {
                const artist = seedProfiles.find((p) => p.id === track.artistId);
                return (
                  <div key={track.id} className="flex items-center gap-3 rounded-xl bg-ink-900/60 p-3">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${track.coverColor}22` }}
                    >
                      <Play className="h-4 w-4 text-bone-100" fill="currentColor" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-bone-100">{track.title}</p>
                      <p className="truncate text-xs text-bone-300">{artist?.name}</p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-bone-300">
                      <ArrowBigUp className="h-3.5 w-3.5 text-tuner-500" />
                      {track.upvotes}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-ink-600/60 bg-ink-900/40 py-14">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-4 text-center sm:px-6 md:grid-cols-4">
          {[
            ['1,200+', 'reviews left'],
            ['300+', 'active listeners'],
            ['85+', 'artists on v1drop'],
            ['4.9★', 'avg. reviewer rating'],
          ].map(([value, label]) => (
            <div key={label}>
              <p className="font-display text-3xl font-bold text-amber-400">{value}</p>
              <p className="mt-1 text-xs uppercase tracking-wide text-bone-300">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="max-w-xl">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">A listening room, not a inbox.</h2>
          <p className="mt-3 text-bone-300">From upload to honest feedback in three steps.</p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <div key={step.title} className="rounded-2xl border border-ink-600/60 bg-ink-800/40 p-6">
              <span className="font-mono text-xs text-amber-500">STEP {String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-3 font-display text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm text-bone-300">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="community" className="border-y border-ink-600/60 bg-ink-900/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">Built for two kinds of members.</h2>
            <p className="mt-3 text-bone-300">Whichever seat you take, the feed rewards honesty over hype.</p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-ink-600/60 bg-ink-800/60 p-8">
              <MessageCircle className="h-7 w-7 text-violet-400" />
              <h3 className="mt-4 font-display text-xl font-semibold">Listeners &amp; reviewers</h3>
              <p className="mt-2 text-sm text-bone-300">
                Stream new drops, vote on what's worth a second listen, and earn points for reviews that give artists
                something to actually work with.
              </p>
              <Button as={Link} to="/signup" variant="secondary" size="sm" className="mt-5">
                Join as a listener
              </Button>
            </div>
            <div className="rounded-2xl border border-ink-600/60 bg-ink-800/60 p-8">
              <Play className="h-7 w-7 text-amber-400" fill="currentColor" />
              <h3 className="mt-4 font-display text-xl font-semibold">Artists</h3>
              <p className="mt-2 text-sm text-bone-300">
                Upload tracks with lyrics, tags, and context, then watch real-time reactions and reviews roll in from
                a community that actually listens.
              </p>
              <Button as={Link} to="/signup?role=artist" size="sm" className="mt-5">
                Drop a track
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id="gamification" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="max-w-xl">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">Feedback that pays off.</h2>
          <p className="mt-3 text-bone-300">Every part of the loyalty system is designed to reward substance.</p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {gamification.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-ink-600/60 bg-ink-800/40 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-700">
                <Icon className="h-5 w-5 text-amber-400" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-bone-300">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-ink-600/60 bg-gradient-to-b from-ink-900/60 to-ink-950 py-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 text-center sm:px-6">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">Your next track deserves real ears.</h2>
          <p className="text-bone-300">Join v1drop free — as a listener or an artist. No algorithm, just people.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button as={Link} to="/signup" size="lg">
              Create your account
            </Button>
            <Button as={Link} to="/login" variant="secondary" size="lg">
              I already have one
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-ink-600/60 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 text-center sm:px-6">
          <div className="flex items-center gap-2 font-display text-lg font-bold">
            <Equalizer />
            v1<span className="text-amber-500">drop</span>
          </div>
          <p className="text-xs text-bone-300">© {new Date().getFullYear()} v1drop. Where tracks meet honest ears.</p>
        </div>
      </footer>
    </div>
  );
}
