import { buildWatermarkLines } from './timestampEngine';
import { LocationSnapshot, WATERMARK_TEMPLATES, WatermarkConfig } from './types';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Draws the Maleo minimalist emblem vector onto any Canvas2D context (for built-in watermark logo option).
 */
function drawMiniMaleoMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 100;
  ctx.scale(s, s);

  // Lens ring
  ctx.beginPath();
  ctx.arc(58, 55, 29, 0, Math.PI * 2);
  ctx.fillStyle = '#3987FF';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(58, 55, 21, 0, Math.PI * 2);
  ctx.fillStyle = '#06142E';
  ctx.fill();

  // Clock hands
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(58, 55);
  ctx.lineTo(58, 41);
  ctx.moveTo(58, 55);
  ctx.lineTo(68, 49);
  ctx.stroke();

  // Golden crest
  ctx.beginPath();
  ctx.moveTo(30, 26);
  ctx.bezierCurveTo(38, 12, 56, 10, 66, 28);
  ctx.bezierCurveTo(52, 24, 42, 24, 30, 26);
  ctx.fillStyle = '#FFB52E';
  ctx.fill();

  // Dark silhouette + golden S breast
  ctx.beginPath();
  ctx.moveTo(32, 26);
  ctx.bezierCurveTo(18, 40, 16, 68, 34, 84);
  ctx.bezierCurveTo(42, 72, 34, 60, 36, 48);
  ctx.bezierCurveTo(38, 36, 52, 32, 65, 32);
  ctx.bezierCurveTo(56, 24, 42, 22, 32, 26);
  ctx.fillStyle = '#1B2333';
  ctx.fill();

  ctx.strokeStyle = '#FFB52E';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(58, 34);
  ctx.bezierCurveTo(38, 36, 32, 52, 42, 64);
  ctx.bezierCurveTo(48, 72, 44, 82, 34, 87);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws an offline vector coordinate locator stamp (used when Map Stamp template is active).
 */
function drawOfflineMapStamp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  accent: string
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, size, size, size * 0.16);
  ctx.fillStyle = 'rgba(6, 20, 46, 0.92)';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1.5, size * 0.03);
  ctx.stroke();

  // Latitude/Longitude grid lines
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 3; i++) {
    const gx = x + (size * i) / 4;
    const gy = y + (size * i) / 4;
    ctx.beginPath();
    ctx.moveTo(gx, y + 4);
    ctx.lineTo(gx, y + size - 4);
    ctx.moveTo(x + 4, gy);
    ctx.lineTo(x + size - 4, gy);
    ctx.stroke();
  }

  // Pin reticle
  const cx = x + size / 2;
  const cy = y + size / 2;
  ctx.strokeStyle = '#35C98A';
  ctx.lineWidth = Math.max(1.5, size * 0.03);
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.22, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#FFB52E';
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function renderWatermarkOntoCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  shutterEpochMs: number,
  config: WatermarkConfig,
  location: LocationSnapshot | null,
  customLogoImg: HTMLImageElement | null = null,
  quickNote: string = ''
): void {
  if (!config.enabled) return;

  const lines = buildWatermarkLines(shutterEpochMs, config, location, quickNote);
  if (lines.length === 0) return;

  const templateSpec = WATERMARK_TEMPLATES.find((t) => t.id === config.template) ?? WATERMARK_TEMPLATES[0];
  const scale = Math.max(width, height) / 1080;
  const primarySize = Math.round(config.textSize * 1.9 * scale);
  const secondarySize = Math.round(primarySize * 0.76);
  const pad = Math.round(config.padding * 1.45 * scale);
  const margin = Math.round(28 * scale);
  const lineGap = Math.round(config.lineSpacing * 1.6 * scale);

  const fontStack =
    config.fontFamily === 'Mono'
      ? '"JetBrains Mono", ui-monospace, monospace'
      : config.fontFamily === 'Serif'
        ? 'Georgia, "Times New Roman", serif'
        : '"Plus Jakarta Sans", system-ui, sans-serif';

  ctx.save();
  ctx.globalAlpha = Math.min(1, Math.max(0.2, config.opacity));
  ctx.textBaseline = 'top';

  const hasCustomLogo = Boolean(customLogoImg);
  const hasLogoSlot = hasCustomLogo || config.showMaleoEmblem;
  const logoSize = hasLogoSlot ? Math.round(primarySize * 1.9) : 0;
  const logoGap = hasLogoSlot ? Math.round(14 * scale) : 0;

  const mapSize = config.showMapStamp ? Math.round(primarySize * 2.4) : 0;
  const mapGap = config.showMapStamp ? Math.round(14 * scale) : 0;

  let maxTextWidth = 0;
  const lineHeights: number[] = [];

  lines.forEach((line, idx) => {
    const fSize = idx === 0 ? primarySize : secondarySize;
    ctx.font = `${idx === 0 ? 700 : 500} ${fSize}px ${fontStack}`;
    const w = ctx.measureText(line).width;
    if (w > maxTextWidth) maxTextWidth = w;
    lineHeights.push(Math.round(fSize * 1.24));
  });

  const totalTextHeight =
    lineHeights.reduce((sum, h) => sum + h, 0) + Math.max(0, lines.length - 1) * lineGap;
  const contentHeight = Math.max(totalTextHeight, logoSize, mapSize);
  const boxW = Math.min(width - margin * 2, pad * 2 + mapSize + mapGap + logoSize + logoGap + maxTextWidth);
  const boxH = pad * 2 + contentHeight;

  let boxX = margin;
  if (config.position.endsWith('center')) boxX = (width - boxW) / 2;
  else if (config.position.endsWith('right')) boxX = width - boxW - margin;

  let boxY = height - boxH - margin;
  if (config.position.startsWith('top')) boxY = margin;

  if (config.backgroundEnabled) {
    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 14 * scale);
    ctx.fillStyle = config.backgroundColor;
    ctx.fill();
  }

  if (config.borderEnabled) {
    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 14 * scale);
    ctx.strokeStyle = templateSpec.accentColor;
    ctx.lineWidth = Math.max(1.5, 2 * scale);
    ctx.stroke();
  }

  let cursorX = boxX + pad;

  if (config.showMapStamp && mapSize > 0) {
    const mapY = boxY + (boxH - mapSize) / 2;
    drawOfflineMapStamp(ctx, cursorX, mapY, mapSize, templateSpec.accentColor);
    cursorX += mapSize + mapGap;
  }

  if (hasLogoSlot && logoSize > 0) {
    const logoY = boxY + (boxH - logoSize) / 2;
    if (customLogoImg) {
      ctx.drawImage(customLogoImg, cursorX, logoY, logoSize, logoSize);
    } else if (config.showMaleoEmblem) {
      drawMiniMaleoMark(ctx, cursorX, logoY, logoSize);
    }
    cursorX += logoSize + logoGap;
  }

  if (config.shadowEnabled) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
    ctx.shadowBlur = 4 * scale;
    ctx.shadowOffsetX = 1 * scale;
    ctx.shadowOffsetY = 1.5 * scale;
  }

  const availableTextW = Math.max(40, boxW - (cursorX - boxX) - pad);
  let cursorY = boxY + (boxH - totalTextHeight) / 2;

  lines.forEach((line, idx) => {
    const fSize = idx === 0 ? primarySize : secondarySize;
    ctx.font = `${idx === 0 ? 700 : 500} ${fSize}px ${fontStack}`;
    ctx.fillStyle = idx === 0 ? config.textColor : '#E2E8F0';
    const textW = Math.min(availableTextW, ctx.measureText(line).width);
    let drawX = cursorX;
    if (config.alignment === 'center') drawX = cursorX + (availableTextW - textW) / 2;
    else if (config.alignment === 'right') drawX = cursorX + (availableTextW - textW);

    ctx.fillText(line, drawX, cursorY, availableTextW);
    cursorY += lineHeights[idx] + lineGap;
  });

  ctx.restore();
}

/**
 * Renders a realistic simulated Sulawesi field / architectural optical viewfinder scene
 * when no physical webcam is attached or camera permission is unavailable in the browser.
 */
export function drawOpticalSimulationFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeMs: number,
  zoom: number,
  isFrontCamera: boolean
): void {
  ctx.save();
  const cx = width / 2;
  const cy = height / 2;
  ctx.translate(cx, cy);
  ctx.scale(zoom, zoom);
  ctx.translate(-cx, -cy);

  // Bright sunlit tropical Sulawesi clear-morning sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, height * 0.72);
  if (isFrontCamera) {
    sky.addColorStop(0, '#388BFF');
    sky.addColorStop(0.55, '#7BC4FF');
    sky.addColorStop(1, '#E0F2FE');
  } else {
    sky.addColorStop(0, '#2577EB');
    sky.addColorStop(0.45, '#59B0FF');
    sky.addColorStop(0.8, '#B8E3FF');
    sky.addColorStop(1, '#FFF0C7');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Subtle warm sun glow near horizon
  const sunGlow = ctx.createRadialGradient(
    width * (isFrontCamera ? 0.25 : 0.78),
    height * 0.24,
    10,
    width * (isFrontCamera ? 0.25 : 0.78),
    height * 0.24,
    width * 0.34
  );
  sunGlow.addColorStop(0, 'rgba(255, 250, 224, 0.75)');
  sunGlow.addColorStop(0.4, 'rgba(255, 232, 163, 0.28)');
  sunGlow.addColorStop(1, 'rgba(255, 232, 163, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, width, height);

  // Bright soft daylight cumulus clouds
  const drift = ((timeMs / 1000) * 8) % (width + 320);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  for (let i = 0; i < 3; i++) {
    const cloudX = ((drift + i * 420) % (width + 300)) - 150;
    const cloudY = height * (0.17 + i * 0.07);
    ctx.beginPath();
    ctx.ellipse(cloudX, cloudY, 136, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant sunlit Sulawesi coastal ridge silhouette
  ctx.beginPath();
  ctx.moveTo(0, height * 0.64);
  ctx.lineTo(width * 0.18, height * 0.44);
  ctx.lineTo(width * 0.36, height * 0.54);
  ctx.lineTo(width * 0.58, height * 0.38);
  ctx.lineTo(width * 0.78, height * 0.51);
  ctx.lineTo(width, height * 0.42);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fillStyle = isFrontCamera ? '#3B6F99' : '#356D96';
  ctx.fill();

  // Foreground bridge / civil engineering field survey deck
  ctx.beginPath();
  ctx.moveTo(0, height * 0.70);
  ctx.lineTo(width, height * 0.62);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fillStyle = '#334155';
  ctx.fill();

  // Crisp sunlit bridge deck rim highlight
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = Math.max(1.5, width * 0.0018);
  ctx.beginPath();
  ctx.moveTo(0, height * 0.70);
  ctx.lineTo(width, height * 0.62);
  ctx.stroke();

  // Architectural steel cable-stay pylons (sharp reference lines for zoom/focus)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = Math.max(2.5, width * 0.0028);
  const pylonX = isFrontCamera ? width * 0.34 : width * 0.66;
  const pylonTop = height * 0.24;
  const deckY = height * 0.66;
  ctx.beginPath();
  ctx.moveTo(pylonX, deckY);
  ctx.lineTo(pylonX, pylonTop);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
  ctx.lineWidth = Math.max(1, width * 0.0013);
  for (let i = 1; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(pylonX, pylonTop + i * 24);
    ctx.lineTo(pylonX - i * 56, deckY);
    ctx.moveTo(pylonX, pylonTop + i * 24);
    ctx.lineTo(pylonX + i * 52, deckY - 6);
    ctx.stroke();
  }

  // Ultra-light natural daylight optical falloff
  const vig = ctx.createRadialGradient(cx, cy, width * 0.28, cx, cy, width * 0.78);
  vig.addColorStop(0, 'rgba(255,255,255,0)');
  vig.addColorStop(1, 'rgba(15, 23, 42, 0.16)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  ctx.restore();
}
