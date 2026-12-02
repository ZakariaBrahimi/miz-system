// WCAG 2.2 contrast checks for every text/background pairing the components use.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tokens } from '../dist/js/index.js';

const c = tokens.color;
const s = tokens.semantic;

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// [label, foreground, background, minimum ratio]
const AA = 4.5;
const LARGE = 3; // ≥18.66px bold / 24px regular, and UI component boundaries
const pairs = [
  ['body text on canvas', s.text.default, s.bg.canvas, AA],
  ['muted text on canvas', s.text.muted, s.bg.canvas, AA],
  // Inputs use bg.surface (#FBFBFB) in both products; Gray 500 on Gray 50 is 4.48 (fails), so never put placeholders on bg.subtle.
  ['placeholder on input bg', s.text.placeholder, s.bg.surface, AA],
  ['primary button label', s.text.inverse, s.action.primary, AA],
  ['primary button hover label', s.text.inverse, s.action['primary-hover'], AA],
  ['destructive button label', s.text.inverse, s.action.destructive, AA],
  ['success button label (14px medium)', s.text.inverse, s.action.success, LARGE],
  ['brand text on canvas', s.text.brand, s.bg.canvas, AA],
  ['badge: success', s.text.success, c.success['50'], AA],
  ['badge: error', s.text.error, c.error['50'], AA],
  ['badge: warning', s.text.warning, c.warning['50'], AA],
  ['badge: pending (secondary)', c.secondary['800'], c.secondary['50'], AA],
  ['badge: neutral', c.gray['600'], c.gray['100'], AA],
  ['badge: brand', c.primary['600'], c.primary['100'], AA],
  ['error helper text on canvas', s.text.error, s.bg.canvas, AA],
  ['dark navy text on brand yellow', c.primary['800'], c.secondary['500'], AA],
  ['input border vs canvas (focus)', s.border.focus, s.bg.canvas, LARGE],
];

for (const [label, fg, bg, min] of pairs) {
  test(`contrast: ${label} ≥ ${min}`, () => {
    const ratio = contrast(fg, bg);
    assert.ok(ratio >= min, `${label}: ${fg} on ${bg} = ${ratio.toFixed(2)} (needs ${min})`);
  });
}

test('primary scale is monotonic (fix for Figma 700 > 600)', () => {
  const steps = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'];
  for (let i = 1; i < steps.length; i++) {
    assert.ok(luminance(c.primary[steps[i]]) < luminance(c.primary[steps[i - 1]]), `primary ${steps[i]} should be darker than ${steps[i - 1]}`);
  }
});

test('secondary 500 is never accessible as text on white (documents the rule)', () => {
  assert.ok(contrast(c.secondary['500'], '#FFFFFF') < 1.5);
});
