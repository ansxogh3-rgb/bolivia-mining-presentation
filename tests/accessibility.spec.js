// @ts-check
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// ── 1. All images must have alt attributes ────────────────────────────────────
test('every <img> in photos.html has an alt attribute', () => {
  const src = fs.readFileSync(path.join(ROOT, 'photos.html'), 'utf8');
  const imgTags = [...src.matchAll(/<img\s([^>]*)>/gi)].map(m => m[0]);

  const missingAlt = imgTags.filter(tag => !/alt\s*=/i.test(tag));
  expect(missingAlt, `Images missing alt attribute: ${missingAlt.join('\n')}`).toHaveLength(0);
});

// ── 2. Alt text should be descriptive, not just sequential labels ─────────────
// photos.html currently uses generic "사진1", "사진2" alt text.
// This test flags placeholder-style alt values so they can be improved.
test('alt text in photos.html should not be generic sequential labels', () => {
  const src = fs.readFileSync(path.join(ROOT, 'photos.html'), 'utf8');
  const alts = [...src.matchAll(/alt="([^"]*)"/gi)].map(m => m[1]);

  // Matches "사진1", "사진2", "photo1", "img1", etc.
  const generic = alts.filter(a => /^(사진|photo|img|image)\d+$/i.test(a.trim()));

  expect(
    generic,
    `${generic.length} image(s) have generic placeholder alt text: ${generic.join(', ')}. ` +
    'Replace with descriptive captions for accessibility.'
  ).toHaveLength(0);
});

// ── 3. Both pages must have <title> ──────────────────────────────────────────
for (const page of ['index.html', 'photos.html']) {
  test(`${page} has a <title>`, () => {
    const src = fs.readFileSync(path.join(ROOT, page), 'utf8');
    expect(src).toMatch(/<title>[^<]+<\/title>/i);
  });
}

// ── 4. Heading hierarchy: h1 before h2 ───────────────────────────────────────
test('index.html uses headings in logical order (h1 before h2)', () => {
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const h1pos = src.indexOf('<h1');
  const h2pos = src.indexOf('<h2');
  expect(h1pos).toBeGreaterThan(0);
  expect(h1pos).toBeLessThan(h2pos);
});
