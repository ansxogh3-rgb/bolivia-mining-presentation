// @ts-check
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// ── 1. HTML file integrity ────────────────────────────────────────────────────
// index.html currently has ~50 lines of leaked setup instructions appended
// after </html>. This test catches that regression.
test('index.html must not have content after </html>', () => {
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const closeTag = src.indexOf('</html>');
  expect(closeTag).toBeGreaterThan(0);

  const remainder = src.slice(closeTag + '</html>'.length).trim();
  expect(remainder, 'Unexpected content found after </html> in index.html').toBe('');
});

test('photos.html must not have content after </html>', () => {
  const src = fs.readFileSync(path.join(ROOT, 'photos.html'), 'utf8');
  const closeTag = src.indexOf('</html>');
  expect(closeTag).toBeGreaterThan(0);

  const remainder = src.slice(closeTag + '</html>'.length).trim();
  expect(remainder, 'Unexpected content found after </html> in photos.html').toBe('');
});

// ── 2. Required HTML boilerplate ──────────────────────────────────────────────
const pages = ['index.html', 'photos.html'];

for (const page of pages) {
  test(`${page} has charset and viewport meta tags`, () => {
    const src = fs.readFileSync(path.join(ROOT, page), 'utf8');
    expect(src).toContain('charset="UTF-8"');
    expect(src).toContain('name="viewport"');
  });

  test(`${page} sets lang attribute on <html>`, () => {
    const src = fs.readFileSync(path.join(ROOT, page), 'utf8');
    expect(src).toMatch(/^<html\s[^>]*lang=/m);
  });
}
