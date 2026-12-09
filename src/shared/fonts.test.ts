import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARABIC_FONT_PRESETS,
  DIGITS_FONT_PRESETS,
  buildGoogleFontsHref,
  clampFontScale,
  resolveArabicFontPreset,
  resolveDigitsFontPreset,
} from './fonts';

test('font presets resolve cleanly with fallback to defaults', () => {
  assert.equal(resolveArabicFontPreset('tajawal').id, 'tajawal');
  assert.equal(resolveArabicFontPreset('unknown-font').id, ARABIC_FONT_PRESETS[0].id);

  assert.equal(resolveDigitsFontPreset('orbitron').id, 'orbitron');
  assert.equal(resolveDigitsFontPreset('missing').id, DIGITS_FONT_PRESETS[0].id);
});

test('clampFontScale enforces safe min and max bounds', () => {
  assert.equal(clampFontScale(undefined), 1);
  assert.equal(clampFontScale(0.2), 0.85);
  assert.equal(clampFontScale(2.5), 1.25);
  assert.equal(clampFontScale(1.12), 1.12);
});

test('buildGoogleFontsHref builds stylesheet url for web fonts and returns null for offline-only system fonts', () => {
  const href = buildGoogleFontsHref('tajawal', 'orbitron');
  assert.ok(href?.includes('family=Tajawal'));
  assert.ok(href?.includes('family=Orbitron'));

  assert.equal(buildGoogleFontsHref('tahoma', 'consolas'), null);
});
