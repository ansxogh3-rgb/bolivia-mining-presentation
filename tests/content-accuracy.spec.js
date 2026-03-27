// @ts-check
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// ── Key financial figures that should never silently change ───────────────────
// Changing an IRR or NPV without a deliberate code review is a high-risk error
// in an investment presentation. These tests act as a change-detection guard.

const FINANCIAL_FACTS = [
  { label: 'IRR', value: '19%' },
  { label: 'NPV', value: '$45M' },
  { label: '회수기간 (payback period)', value: '6.5년' },
  { label: 'KORES stake', value: '25%' },
  { label: 'Ducksan Gold & Rich stake', value: '30%' },
  { label: 'Gold production target', value: '50,000 oz/년' },
  { label: 'Copper production target', value: '3,000톤/년' },
  { label: 'Project lifetime', value: '15년' },
];

for (const { label, value } of FINANCIAL_FACTS) {
  test(`index.html contains correct ${label} figure`, () => {
    const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    expect(src, `Expected to find "${value}" for ${label}`).toContain(value);
  });
}

// ── Investment recommendation must be present ─────────────────────────────────
test('index.html states the investment recommendation', () => {
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  expect(src).toContain('CONDITIONAL GO');
});

// ── Risk levels must be documented ───────────────────────────────────────────
test('index.html documents political risk as HIGH', () => {
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  expect(src).toContain('HIGH');
});
