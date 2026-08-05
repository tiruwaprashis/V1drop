import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, FileAudio, CheckCircle2 } from 'lucide-react';
import DashboardShell from '../../components/layout/DashboardShell';
import { Card, Button } from '../../components/ui/Primitives';
import { useApp } from '../../lib/AppContext';

const COVER_COLORS = ['#FF8A3D', '#7357FF', '#3ED598', '#FF5D5D', '#8C7CFF', '#FFB067'];

export default function ArtistUpload() {
  const { addTrack } = useApp();
  const navigate = useNavigate();

  const [selectedFile, setSelectedFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [tags, setTags] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setFileName(file.name);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !selectedFile) {
      setError('Please choose an audio file and give your track a title.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('audio', selectedFile);
      formData.append('title', title.trim());
      formData.append('description', description.trim() || 'No description provided.');
      formData.append('lyrics', lyrics.trim() || '');
      formData.append('tags', tags.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 6).join(','));
      formData.append('coverColor', COVER_COLORS[Math.floor(Math.random() * COVER_COLORS.length)]);

      await addTrack(formData);
      setDone(true);
      setTimeout(() => navigate('/artist'), 1400);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell>
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Upload a track</h1>
      <p className="mt-1 text-sm text-bone-300">Give listeners context — the more detail, the better the feedback.</p>

      <Card className="mt-6 max-w-2xl p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-bone-300">Audio file</label>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-ink-500 bg-ink-900/40 px-4 py-6 text-sm text-bone-300 hover:border-amber-500">
              <input type="file" accept=".mp3,.wav,audio/*" onChange={handleFile} className="hidden" />
              {fileName ? (
                <>
                  <FileAudio className="h-5 w-5 text-amber-400" />
                  <span className="text-bone-100">{fileName}</span>
                </>
              ) : (
                <>
                  <UploadCloud className="h-5 w-5" />
                  Click to choose an .mp3 or .wav file
                </>
              )}
            </label>
            <p className="mt-1.5 text-xs text-bone-300/70">
              Upload an .mp3 or .wav file. The backend will store it in your Supabase bucket and attach the public URL to the track.
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-bone-300">Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Track title"
              className="w-full rounded-xl border border-ink-600 bg-ink-900/60 px-4 py-2.5 text-sm text-bone-100 placeholder:text-bone-300/50 focus:border-amber-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-bone-300">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What should listeners know before pressing play?"
              className="w-full resize-none rounded-xl border border-ink-600 bg-ink-900/60 px-4 py-2.5 text-sm text-bone-100 placeholder:text-bone-300/50 focus:border-amber-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-bone-300">Lyrics (optional)</label>
            <textarea
              rows={4}
              value={lyrics}
              onChange={(e) => setLyrics(e.target.value)}
              placeholder="Paste lyrics here if you'd like listeners to follow along"
              className="w-full resize-none rounded-xl border border-ink-600 bg-ink-900/60 px-4 py-2.5 text-sm text-bone-100 placeholder:text-bone-300/50 focus:border-amber-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-bone-300">Tags</label>
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="lofi, bedroom-pop, demo (comma separated)"
              className="w-full rounded-xl border border-ink-600 bg-ink-900/60 px-4 py-2.5 text-sm text-bone-100 placeholder:text-bone-300/50 focus:border-amber-500"
            />
          </div>

          {error && <p className="rounded-lg bg-flag-500/10 px-3 py-2 text-sm text-flag-500">{error}</p>}

          {done ? (
            <p className="flex items-center gap-2 rounded-xl bg-tuner-500/10 px-4 py-3 text-sm text-tuner-500">
              <CheckCircle2 className="h-4 w-4" /> Track submitted — pending admin review.
            </p>
          ) : (
            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              <UploadCloud className="h-4 w-4" /> {submitting ? 'Submitting...' : 'Submit track for review'}
            </Button>
          )}
        </form>
      </Card>
    </DashboardShell>
  );
}
