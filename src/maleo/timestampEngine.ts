import {
  CapturedMediaItem,
  DateFormatOption,
  LocationSnapshot,
  WatermarkConfig,
  WATERMARK_TEMPLATES,
  WatermarkTemplateId,
} from './types';

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatShutterDate(epochMs: number, format: DateFormatOption): string {
  const d = new Date(epochMs);
  const dd = pad2(d.getDate());
  const mm = pad2(d.getMonth() + 1);
  const yyyy = d.getFullYear();
  const mmm = MONTHS_SHORT[d.getMonth()];

  switch (format) {
    case 'DD/MM/YYYY':
      return `${dd}/${mm}/${yyyy}`;
    case 'MM/DD/YYYY':
      return `${mm}/${dd}/${yyyy}`;
    case 'YYYY-MM-DD':
      return `${yyyy}-${mm}-${dd}`;
    case 'DD MMM YYYY':
      return `${dd} ${mmm} ${yyyy}`;
  }
}

export function formatShutterTime(
  epochMs: number,
  config: Pick<WatermarkConfig, 'timeFormat' | 'use24Hour' | 'showTimezone'>
): string {
  const d = new Date(epochMs);
  const rawHours = d.getHours();
  const mins = pad2(d.getMinutes());
  const secs = pad2(d.getSeconds());

  let timeStr: string;
  if (config.use24Hour) {
    const hh = pad2(rawHours);
    timeStr = config.timeFormat === 'HH:mm:ss' ? `${hh}:${mins}:${secs}` : `${hh}:${mins}`;
  } else {
    const period = rawHours >= 12 ? 'PM' : 'AM';
    const h12 = pad2(rawHours % 12 === 0 ? 12 : rawHours % 12);
    timeStr = config.timeFormat === 'HH:mm:ss' ? `${h12}:${mins}:${secs} ${period}` : `${h12}:${mins} ${period}`;
  }

  if (config.showTimezone) {
    const offsetMin = -d.getTimezoneOffset();
    const sign = offsetMin >= 0 ? '+' : '-';
    const absMin = Math.abs(offsetMin);
    const oh = pad2(Math.floor(absMin / 60));
    const om = pad2(absMin % 60);
    return `${timeStr} UTC${sign}${oh}:${om}`;
  }
  return timeStr;
}

export function formatCompassCardinal(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const normalized = ((deg % 360) + 360) % 360;
  const idx = Math.floor((normalized + 22.5) / 45) % 8;
  return `${dirs[idx]} ${Math.round(normalized)}°`;
}

export function buildMediaFilename(
  epochMs: number,
  isVideo: boolean,
  prefix: string = 'MALEO',
  collisionIndex: number = 0
): string {
  const d = new Date(epochMs);
  const cleanPrefix = prefix.trim().replace(/[^A-Za-z0-9_-]/g, '') || 'MALEO';
  const datePart = `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
  const timePart = `${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}`;
  const suffix = collisionIndex > 0 ? `_${collisionIndex}` : '';
  const ext = isVideo ? 'webm' : 'jpg';
  return `${cleanPrefix}_${datePart}_${timePart}${suffix}.${ext}`;
}

export function buildAndroidMediaFilename(epochMs: number, isVideo: boolean, prefix: string = 'MALEO'): string {
  const d = new Date(epochMs);
  const cleanPrefix = prefix.trim().replace(/[^A-Za-z0-9_-]/g, '') || 'MALEO';
  const datePart = `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
  const timePart = `${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}`;
  return `${cleanPrefix}_${datePart}_${timePart}.${isVideo ? 'mp4' : 'jpg'}`;
}

/**
 * Resolves the active location label: user's manual override always wins over
 * auto-detected maps/GPS address (since geocoders often miss exact field sites).
 */
export function resolveEffectiveLocationLabel(
  config: Pick<WatermarkConfig, 'customLocationName'>,
  location: LocationSnapshot | null
): string | null {
  const manual = config.customLocationName?.trim();
  if (manual) return manual;
  if (location && location.status === 'available' && location.addressLabel?.trim()) {
    return location.addressLabel.trim();
  }
  return null;
}

/**
 * Computes exact watermark text lines. Strictly omits raw GPS coordinates unless genuine GPS
 * fix is available (never fabricates coordinates), while allowing manual customLocationName edits.
 */
export function buildWatermarkLines(
  shutterEpochMs: number,
  config: WatermarkConfig,
  location: LocationSnapshot | null,
  quickNote: string = ''
): string[] {
  const lines: string[] = [];

  const dateText = config.showDate ? formatShutterDate(shutterEpochMs, config.dateFormat) : '';
  const timeText = config.showTime ? formatShutterTime(shutterEpochMs, config) : '';
  const headerLine = [dateText, timeText].filter(Boolean).join('  ');
  if (headerLine) lines.push(headerLine);

  const hasLiveGps = Boolean(location && location.status === 'available');
  const hasCoords = Boolean(hasLiveGps && location!.latitude !== null && location!.longitude !== null);
  const coordStr = hasCoords
    ? `${location!.latitude!.toFixed(6)}, ${location!.longitude!.toFixed(6)}`
    : null;
  const addrStr = resolveEffectiveLocationLabel(config, location);

  if (config.gpsMode === 'off') {
    if (config.customLocationName?.trim()) {
      lines.push(config.customLocationName.trim());
    }
  } else if (config.gpsMode === 'coords') {
    if (coordStr) lines.push(`GPS ${coordStr}`);
  } else if (config.gpsMode === 'address') {
    if (addrStr) lines.push(addrStr);
  } else if (config.gpsMode === 'both') {
    if (addrStr) lines.push(addrStr);
    if (coordStr) lines.push(`GPS ${coordStr}`);
  } else if (config.gpsMode === 'all') {
    if (addrStr) lines.push(addrStr);
    if (hasLiveGps && location) {
      const telemetry: string[] = [];
      if (coordStr) telemetry.push(`GPS ${coordStr}`);
      if (config.showAltitude && location.altitudeMeters !== null) {
        telemetry.push(`ALT ${Math.round(location.altitudeMeters)}m`);
      }
      if (config.showCompass && location.compassDeg !== null) {
        telemetry.push(`HDG ${formatCompassCardinal(location.compassDeg)}`);
      }
      if (telemetry.length > 0) lines.push(telemetry.join(' · '));
    }
  }

  if (config.customText.trim()) {
    lines.push(config.customText.trim());
  }
  if (quickNote.trim()) {
    lines.push(quickNote.trim());
  }

  return lines;
}

export function applyWatermarkTemplate(
  current: WatermarkConfig,
  templateId: WatermarkTemplateId
): WatermarkConfig {
  const spec = WATERMARK_TEMPLATES.find((t) => t.id === templateId);
  if (!spec) return current;
  return {
    ...current,
    template: spec.id,
    position: spec.defaultPosition,
    backgroundEnabled: spec.backgroundEnabled,
    backgroundColor: spec.backgroundColor,
    borderEnabled: spec.borderEnabled,
    showMapStamp: spec.showMapStamp,
    fontFamily: spec.fontFamily,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function buildPrintableReportHtml(title: string, items: CapturedMediaItem[]): string {
  const escapeHtml = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const photos = items.filter((i) => !i.isVideo);
  const cards = photos
    .map(
      (item, idx) => `
      <section class="record">
        <div class="record-head">
          <strong>${idx + 1}. ${escapeHtml(item.filename)}</strong>
          <span>${escapeHtml(item.formattedTimestamp)}</span>
        </div>
        <img src="${item.mediaUrl}" alt="${escapeHtml(item.filename)}" />
        <div class="meta">
          <div>Resolution: ${item.width} × ${item.height} · Size: ${formatBytes(item.sizeBytes)}</div>
          ${
            item.latitude !== null && item.longitude !== null
              ? `<div>GPS: ${item.latitude.toFixed(6)}, ${item.longitude.toFixed(6)}</div>`
              : ''
          }
          ${item.addressLabel ? `<div>Location: ${escapeHtml(item.addressLabel)}</div>` : ''}
          ${item.quickNote ? `<div class="note">Note: ${escapeHtml(item.quickNote)}</div>` : ''}
        </div>
      </section>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>MALEO Timestamp — ${escapeHtml(title)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #101522; margin: 32px; }
  header { border-bottom: 2px solid #101522; padding-bottom: 12px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: baseline; }
  h1 { font-size: 20px; margin: 0; }
  .sub { font-size: 12px; color: #526078; }
  .record { page-break-inside: avoid; border: 1px solid #d9e1ee; border-radius: 10px; padding: 16px; margin-bottom: 20px; }
  .record-head { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 10px; }
  img { max-width: 100%; max-height: 420px; border-radius: 6px; display: block; margin: 0 auto 12px; }
  .meta { font-size: 12px; color: #334155; line-height: 1.6; }
  .note { margin-top: 6px; font-weight: 600; color: #101522; }
  footer { margin-top: 28px; font-size: 11px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 10px; }
</style>
</head>
<body>
  <header>
    <h1>MALEO Timestamp — ${escapeHtml(title)}</h1>
    <div class="sub">Capture the Moment. Keep the Proof. · ${photos.length} Photo(s)</div>
  </header>
  ${cards}
  <footer>Generated locally by MALEO Timestamp. Device-clock timestamps are documentation aids and not tamper-proof forensic evidence.</footer>
</body>
</html>`;
}
