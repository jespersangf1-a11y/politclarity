import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bannerToneSurface, badgeToneStyle } from './tone';
import { lightColors } from '../../theme/colors';

test('bannerToneSurface: warn/error use amber/coral surfaces, NOT the blue info surface', () => {
  const warn = bannerToneSurface('warn', lightColors);
  const err = bannerToneSurface('error', lightColors);
  assert.equal(warn.bg, lightColors.bgWarn);
  assert.equal(warn.fg, lightColors.amber600);
  assert.equal(err.bg, lightColors.bgError);
  assert.notEqual(err.bg, lightColors.bgInfo); // the whole point
});

test('bannerToneSurface: info still blue, success teal', () => {
  assert.equal(bannerToneSurface('info', lightColors).bg, lightColors.bgInfo);
  assert.equal(bannerToneSurface('success', lightColors).bg, lightColors.bgSuccess);
});

test('badgeToneStyle: live uses the live token', () => {
  assert.equal(badgeToneStyle('live', lightColors).bg, lightColors.live);
});
