import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyWatermarkTemplate,
  buildAndroidMediaFilename,
  buildMediaFilename,
  buildPrintableReportHtml,
  buildWatermarkLines,
  formatCompassCardinal,
  formatShutterDate,
  formatShutterTime,
} from './timestampEngine';
import { DEFAULT_WATERMARK_CONFIG, LocationSnapshot, WATERMARK_TEMPLATES } from './types';

test('formatShutterDate supports all four requested date formats', () => {
  const sample = new Date(2026, 6, 9, 14, 5, 8).getTime(); // 9 Jul 2026
  assert.equal(formatShutterDate(sample, 'DD/MM/YYYY'), '09/07/2026');
  assert.equal(formatShutterDate(sample, 'MM/DD/YYYY'), '07/09/2026');
  assert.equal(formatShutterDate(sample, 'YYYY-MM-DD'), '2026-07-09');
  assert.equal(formatShutterDate(sample, 'DD MMM YYYY'), '09 Jul 2026');
});

test('formatShutterTime supports 24h, 12h, HH:mm:ss, HH:mm, and timezone', () => {
  const sample = new Date(2026, 6, 9, 14, 5, 8).getTime();
  assert.equal(
    formatShutterTime(sample, { timeFormat: 'HH:mm:ss', use24Hour: true, showTimezone: false }),
    '14:05:08'
  );
  assert.equal(
    formatShutterTime(sample, { timeFormat: 'HH:mm', use24Hour: true, showTimezone: false }),
    '14:05'
  );
  assert.equal(
    formatShutterTime(sample, { timeFormat: 'HH:mm:ss', use24Hour: false, showTimezone: false }),
    '02:05:08 PM'
  );
  const withTz = formatShutterTime(sample, {
    timeFormat: 'HH:mm',
    use24Hour: true,
    showTimezone: true,
  });
  assert.ok(withTz.includes('UTC'));
});

test('buildMediaFilename and buildAndroidMediaFilename follow MALEO_YYYYMMDD_HHMMSS standard', () => {
  const sample = new Date(2026, 6, 9, 14, 5, 8).getTime();
  assert.equal(buildMediaFilename(sample, false), 'MALEO_20260709_140508.jpg');
  assert.equal(buildMediaFilename(sample, false, 'MALEO', 2), 'MALEO_20260709_140508_2.jpg');
  assert.equal(buildAndroidMediaFilename(sample, true), 'MALEO_20260709_140508.mp4');
});

test('buildWatermarkLines never fabricates GPS when unavailable or off', () => {
  const sample = new Date(2026, 6, 9, 14, 5, 8).getTime();
  const unavailable: LocationSnapshot = {
    latitude: null,
    longitude: null,
    altitudeMeters: null,
    accuracyMeters: null,
    compassDeg: null,
    addressLabel: null,
    status: 'denied',
  };
  const lines = buildWatermarkLines(sample, { ...DEFAULT_WATERMARK_CONFIG, gpsMode: 'all' }, unavailable);
  assert.equal(lines.length, 1);
  assert.ok(!lines.some((l) => l.includes('GPS')));
});

test('buildWatermarkLines formats authentic GPS, altitude, and compass when available', () => {
  const sample = new Date(2026, 6, 9, 14, 5, 8).getTime();
  const available: LocationSnapshot = {
    latitude: -0.8917,
    longitude: 119.8707,
    altitudeMeters: 42,
    accuracyMeters: 6,
    compassDeg: 90,
    addressLabel: 'Palu, Sulawesi Tengah',
    status: 'available',
  };
  const lines = buildWatermarkLines(
    sample,
    { ...DEFAULT_WATERMARK_CONFIG, gpsMode: 'all', customText: 'Bridge Inspection' },
    available
  );
  assert.ok(lines.some((l) => l.includes('Palu, Sulawesi Tengah')));
  assert.ok(lines.some((l) => l.includes('-0.891700, 119.870700')));
  assert.ok(lines.some((l) => l.includes('ALT 42m')));
  assert.ok(lines.some((l) => l.includes('HDG E 90°')));
  assert.ok(lines.includes('Bridge Inspection'));
});

test('all 10 free watermark templates exist and apply cleanly', () => {
  assert.equal(WATERMARK_TEMPLATES.length, 10);
  const mapCfg = applyWatermarkTemplate(DEFAULT_WATERMARK_CONFIG, 'map-stamp');
  assert.equal(mapCfg.showMapStamp, true);
  assert.equal(mapCfg.template, 'map-stamp');
  assert.equal(formatCompassCardinal(0), 'N 0°');
  assert.equal(formatCompassCardinal(225), 'SW 225°');
});

test('buildPrintableReportHtml escapes HTML and includes non-forensic disclaimer', () => {
  const html = buildPrintableReportHtml('Site <Audit>', [
    {
      id: '1',
      filename: 'MALEO_20260709_140508.jpg',
      isVideo: false,
      mediaUrl: 'data:image/jpeg;base64,abc',
      shutterEpochMs: 1767225600000,
      formattedTimestamp: '09/07/2026 14:05:08',
      width: 1920,
      height: 1080,
      sizeBytes: 204800,
      latitude: null,
      longitude: null,
      addressLabel: null,
      quickNote: 'Pier 3 <ok>',
      templateUsed: 'classic',
    },
  ]);
  assert.ok(html.includes('Site &lt;Audit&gt;'));
  assert.ok(html.includes('Pier 3 &lt;ok&gt;'));
  assert.ok(html.includes('not tamper-proof forensic evidence'));
});

test('customLocationName overrides inaccurate maps address while keeping real GPS authentic', () => {
  const sample = new Date(2026, 6, 9, 14, 5, 8).getTime();
  const inaccurateMapsGps: LocationSnapshot = {
    latitude: -0.8917,
    longitude: 119.8707,
    altitudeMeters: 42,
    accuracyMeters: 8,
    compassDeg: null,
    addressLabel: 'Wrong Nearby Street, Palu',
    status: 'available',
  };
  const overridden = buildWatermarkLines(
    sample,
    {
      ...DEFAULT_WATERMARK_CONFIG,
      gpsMode: 'both',
      customLocationName: 'Proyek Jembatan Palu — Sektor Utara',
    },
    inaccurateMapsGps
  );
  assert.ok(overridden.includes('Proyek Jembatan Palu — Sektor Utara'));
  assert.ok(!overridden.some((l) => l.includes('Wrong Nearby Street')));
  assert.ok(overridden.some((l) => l.includes('GPS -0.891700, 119.870700')));

  // Offline / GPS off still prints user-edited location name without fabricating coordinates
  const offlineLines = buildWatermarkLines(
    sample,
    {
      ...DEFAULT_WATERMARK_CONFIG,
      gpsMode: 'both',
      customLocationName: 'Desa Lore Lindu, Sulawesi Tengah',
    },
    null
  );
  assert.ok(offlineLines.includes('Desa Lore Lindu, Sulawesi Tengah'));
  assert.ok(!offlineLines.some((l) => l.includes('GPS')));
});
