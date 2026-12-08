'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeMode, sortVideos } = require('../scripts/library-sort.js');

const videos = [
  { name: 'Episode 10.mkv', size: 100, file: { lastModified: 1000 }, subFiles: [] },
  { name: 'Episode 2.mkv', size: 500, file: { lastModified: 3000 }, subFiles: [{ name: 'fa.srt' }] },
  { name: 'Episode 1.mkv', size: 250, file: { lastModified: 2000 }, subFiles: [] },
];

test('library sort rejects unknown modes and defaults to natural name order', () => {
  assert.equal(normalizeMode('unknown'), 'name-asc');
  assert.deepEqual(sortVideos(videos, 'unknown').map((item) => item.name), [
    'Episode 1.mkv', 'Episode 2.mkv', 'Episode 10.mkv',
  ]);
});

test('library sort supports reverse natural filename order', () => {
  assert.deepEqual(sortVideos(videos, 'name-desc').map((item) => item.name), [
    'Episode 10.mkv', 'Episode 2.mkv', 'Episode 1.mkv',
  ]);
});

test('library sort supports file size and modification date', () => {
  assert.deepEqual(sortVideos(videos, 'size-desc').map((item) => item.size), [500, 250, 100]);
  assert.deepEqual(sortVideos(videos, 'date-desc').map((item) => item.name), [
    'Episode 2.mkv', 'Episode 1.mkv', 'Episode 10.mkv',
  ]);
});

test('library sort puts videos with matching subtitles first', () => {
  assert.deepEqual(sortVideos(videos, 'subtitles-first').map((item) => item.name), [
    'Episode 2.mkv', 'Episode 1.mkv', 'Episode 10.mkv',
  ]);
});

test('library sorting never mutates the canonical input playlist', () => {
  const original = videos.map((item) => item.name);
  sortVideos(videos, 'size-desc');
  assert.deepEqual(videos.map((item) => item.name), original);
});
