import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';
import { fileTypeFromBuffer } from 'file-type';

const supabaseUrl = env.supabaseUrl;
const supabaseKey = env.supabaseKey;

export const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;

export function toMp3FileName(originalName = '') {
  const normalized = originalName.trim().toLowerCase();
  const withoutExtension = normalized.replace(/\.mp3$/i, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'track';
  return `${withoutExtension}.mp3`;
}

export function buildTrackAudioPath(artistId, originalName) {
  const safeArtistId = String(artistId || 'artist').trim().toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
  return `${safeArtistId}/${toMp3FileName(originalName)}`;
}

export async function uploadTrackAudio(file, artistId) {
  if (!file) {
    throw new Error('No audio file provided.');
  }

  if (!supabase) {
    throw new Error('Supabase storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the backend environment.');
  }

  const bucket = env.supabaseBucket || 'track';
  const filePath = buildTrackAudioPath(artistId, file.originalname);
  const buffer = Buffer.isBuffer(file.buffer) ? file.buffer : Buffer.from(file.buffer || []);

  // Prefer detecting the MIME type from the buffer to avoid relying on the
  // client-provided `mimetype`, which can be incorrect and may cause the
  // storage provider to reject the file.
  let detectedMime = file.mimetype || 'audio/mpeg';
  try {
    const ft = await fileTypeFromBuffer(buffer);
    if (ft?.mime) detectedMime = ft.mime;
  } catch (e) {
    // Detection failed — fall back to the provided mimetype.
  }

  // Try uploading with detected MIME type. If Supabase rejects it with a
  // "mime type ... is not supported" message, retry with a common alias
  // that some servers expect, and finally without contentType to let the
  // storage provider infer it.
  const triedMimes = [];
  const attempts = [detectedMime];
  if (detectedMime === 'audio/mpeg') attempts.push('audio/mp3');
  attempts.push(null); // no contentType

  let lastError = null;
  for (const ct of attempts) {
    triedMimes.push(ct || '<none>');
    const opts = { upsert: true };
    if (ct) opts.contentType = ct;
    const { error } = await supabase.storage.from(bucket).upload(filePath, buffer, opts);
    if (!error) {
      // successful upload
      const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(filePath);
      return {
        path: filePath,
        url: publicUrlData?.publicUrl || '',
      };
    }
    lastError = error;
    // If the error message doesn't indicate a MIME-related rejection, stop retrying.
    const msg = String(error.message || '');
    if (!/mime type|not supported|unsupported/i.test(msg)) {
      break;
    }
  }

  // All attempts failed — include the tried mimes to aid debugging.
  const errMsg = lastError?.message || 'Failed to upload track audio.';
  throw new Error(`${errMsg} (tried contentTypes: ${triedMimes.join(', ')})`);

  const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(filePath);
  return {
    path: filePath,
    url: publicUrlData?.publicUrl || '',
  };
}
