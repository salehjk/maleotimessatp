import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAndroidVectorXml,
  buildStandaloneSvg,
  getClockAngles,
  polarToCartesian,
} from './geometry';
import { EXPORT_SPECS, LogoConfig, MALEO_PALETTE } from './types';

test('clock angle presets compute exact expected angles', () => {
  assert.deepEqual(getClockAngles('reference'), {
    hourDeg: 60,
    minuteDeg: 0,
    label: '02:00',
  });
  assert.deepEqual(getClockAngles('horology'), {
    hourDeg: 305,
    minuteDeg: 60,
    label: '10:10',
  });
  assert.deepEqual(getClockAngles('quarter'), {
    hourDeg: 7.5,
    minuteDeg: 90,
    label: '12:15',
  });

  const sampleDate = new Date(2026, 5, 10, 3, 30, 0);
  const live = getClockAngles('live', sampleDate);
  assert.equal(live.minuteDeg, 180);
  assert.equal(live.hourDeg, 105);
  assert.equal(live.label, '03:30');
});

test('polarToCartesian maps 0 degrees to 12 oclock and 90 degrees to 3 oclock', () => {
  const twelve = polarToCartesian(500, 500, 100, 0);
  assert.deepEqual(twelve, { x: 500, y: 400 });

  const three = polarToCartesian(500, 500, 100, 90);
  assert.deepEqual(three, { x: 600, y: 500 });
});

test('standalone SVG guarantees true 1:1 transparency with zero text or opaque background', () => {
  const configs: LogoConfig[] = [
    { variant: 'signature', clockPreset: 'reference', finish: 'studio' },
    { variant: 'emblem', clockPreset: 'horology', finish: 'flat' },
    { variant: 'micro', clockPreset: 'quarter', finish: 'studio' },
    { variant: 'monochrome', clockPreset: 'reference', finish: 'flat' },
  ];

  for (const cfg of configs) {
    const svg = buildStandaloneSvg(cfg);
    assert.ok(svg.includes('viewBox="0 0 1024 1024"'), 'Must maintain square 1:1 1024 viewBox');
    assert.ok(!svg.includes('<text'), 'Must never include text or typography');
    assert.ok(!svg.includes('watermark'), 'Must never include watermarks');
    // For color variants, ensure no full-bleed background <rect> exists outside <mask>
    if (cfg.variant !== 'monochrome') {
      assert.ok(!svg.includes('<rect'), 'Color SVG must not include any background rect');
    }
  }
});

test('signature variant includes viewfinder brackets while emblem omits them', () => {
  const signatureSvg = buildStandaloneSvg({
    variant: 'signature',
    clockPreset: 'reference',
    finish: 'studio',
  });
  const emblemSvg = buildStandaloneSvg({
    variant: 'emblem',
    clockPreset: 'reference',
    finish: 'studio',
  });

  assert.ok(signatureSvg.includes('M 112 256 L 112 156'), 'Signature variant must render corner brackets');
  assert.ok(!emblemSvg.includes('M 112 256 L 112 156'), 'Emblem variant must omit corner brackets');
});

test('Android VectorDrawable XML uses 108dp adaptive icon spec with 0.66 safe-zone scale', () => {
  const xml = buildAndroidVectorXml({
    variant: 'emblem',
    clockPreset: 'reference',
    finish: 'studio',
  });
  assert.ok(xml.includes('android:width="108dp"'));
  assert.ok(xml.includes('android:height="108dp"'));
  assert.ok(xml.includes('android:scaleX="0.66"'));
  assert.ok(xml.includes('xmlns:android="http://schemas.android.com/apk/res/android"'));
});

test('palette and export specs cover all required Android mipmap densities and master sizes', () => {
  assert.equal(MALEO_PALETTE.length, 5);
  const sizes = EXPORT_SPECS.filter((s) => s.format === 'png').map((s) => s.size);
  assert.deepEqual(sizes, [2048, 1024, 512, 432, 192, 144, 96, 72, 48]);
});
