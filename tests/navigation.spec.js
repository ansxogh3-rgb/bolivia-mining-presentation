// @ts-check
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// ── Cross-page navigation ─────────────────────────────────────────────────────
// Currently neither page links to the other. These tests document the gap
// and will pass once navigation is added.

test('index.html links to photos.html', () => {
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  expect(src, 'index.html should contain a link to the photo gallery (photos.html)').toContain(
    'photos.html'
  );
});

test('photos.html links back to index.html', () => {
  const src = fs.readFileSync(path.join(ROOT, 'photos.html'), 'utf8');
  expect(src, 'photos.html should contain a link back to the main report (index.html)').toContain(
    'index.html'
  );
});

// ── All internal hrefs point to files that exist ──────────────────────────────
for (const page of ['index.html', 'photos.html']) {
  test(`all internal links in ${page} resolve to existing files`, () => {
    const src = fs.readFileSync(path.join(ROOT, page), 'utf8');
    const hrefs = [...src.matchAll(/href="([^"#?]+)"/gi)]
      .map(m => m[1])
      .filter(h => !h.startsWith('http') && !h.startsWith('mailto'));

    const missing = hrefs.filter(h => !fs.existsSync(path.resolve(ROOT, h)));
    expect(missing, `Broken internal links in ${page}: ${missing.join(', ')}`).toHaveLength(0);
  });
}
