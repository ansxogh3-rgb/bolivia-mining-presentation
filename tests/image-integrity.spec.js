// @ts-check
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// ── 1. Every image referenced in photos.html exists on disk ──────────────────
// photos.html currently references 14 images out of 209 in the repo.
// This test ensures those references are never accidentally broken.
test('all images referenced in photos.html exist on disk', () => {
  const src = fs.readFileSync(path.join(ROOT, 'photos.html'), 'utf8');
  const matches = [...src.matchAll(/src="([^"]+\.jpe?g)"/gi)];

  expect(matches.length, 'Expected at least one image in photos.html').toBeGreaterThan(0);

  const missing = [];
  for (const [, imgPath] of matches) {
    const abs = path.resolve(ROOT, imgPath);
    if (!fs.existsSync(abs)) missing.push(imgPath);
  }

  expect(missing, `Missing image files: ${missing.join(', ')}`).toHaveLength(0);
});

// ── 2. No images referenced in photos.html are zero-byte / corrupt ───────────
test('all referenced images are non-empty files', () => {
  const src = fs.readFileSync(path.join(ROOT, 'photos.html'), 'utf8');
  const matches = [...src.matchAll(/src="([^"]+\.jpe?g)"/gi)];

  const empty = [];
  for (const [, imgPath] of matches) {
    const abs = path.resolve(ROOT, imgPath);
    if (fs.existsSync(abs) && fs.statSync(abs).size === 0) empty.push(imgPath);
  }

  expect(empty, `Zero-byte image files: ${empty.join(', ')}`).toHaveLength(0);
});

// ── 3. Gallery coverage: warn when repo has far more images than shown ────────
// This test documents the current gap (14 shown / 209 available).
// Adjust the threshold as the gallery is expanded.
test('photos.html shows at least 14 of the available site images', () => {
  const src = fs.readFileSync(path.join(ROOT, 'photos.html'), 'utf8');
  const referenced = [...src.matchAll(/src="([^"]+\.jpe?g)"/gi)].length;

  const allImages = fs.readdirSync(ROOT).filter(f => /\.jpe?g$/i.test(f)).length;

  expect(referenced).toBeGreaterThanOrEqual(14);
  // Log the gap so reviewers are aware
  console.log(`Gallery coverage: ${referenced}/${allImages} images shown`);
});
