import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTrackAudioPath, toMp3FileName } from '../src/utils/supabaseStorage.js';

test('toMp3FileName preserves mp3 extension and sanitizes the name', () => {
  assert.equal(toMp3FileName('My Track!.mp3'), 'my-track.mp3');
  assert.equal(toMp3FileName('  Another Song  '), 'another-song.mp3');
});

test('buildTrackAudioPath includes artist prefix and mp3 extension', () => {
  const path = buildTrackAudioPath('artist_123', 'My Track!.mp3');
  assert.match(path, /^artist_123\//);
  assert.match(path, /\.mp3$/);
});
