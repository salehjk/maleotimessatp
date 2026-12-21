import { ClockAngles, ClockPreset, LogoConfig } from './types';

export const LENS_CENTER = { cx: 614, cy: 556 } as const;

export function getClockAngles(preset: ClockPreset, now: Date = new Date()): ClockAngles {
  switch (preset) {
    case 'reference':
      // 2:00 — faithful to the concept sketch (minute at 12, hour at 2)
      return { hourDeg: 60, minuteDeg: 0, label: '02:00' };
    case 'horology':
      // 10:10 — classic symmetrical watchmaker framing
      return { hourDeg: 305, minuteDeg: 60, label: '10:10' };
    case 'quarter':
      // 12:15 — sharp architectural 90-degree timestamp angle
      return { hourDeg: 7.5, minuteDeg: 90, label: '12:15' };
    case 'live': {
      const hours = now.getHours() % 12;
      const minutes = now.getMinutes();
      const seconds = now.getSeconds();
      const minuteDeg = (minutes + seconds / 60) * 6;
      const hourDeg = (hours + minutes / 60) * 30;
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(minutes).padStart(2, '0');
      return { hourDeg, minuteDeg, label: `${hh}:${mm}` };
    }
  }
}

export function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number
): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: Number((cx + radius * Math.cos(rad)).toFixed(2)),
    y: Number((cy + radius * Math.sin(rad)).toFixed(2)),
  };
}

/**
 * Shared pure geometric paths for the Maleo Sulawesi Timestamp Camera symbol.
 * Engineered on a 1024x1024 transparent coordinate grid with zero text and zero opaque background.
 */
export const MALEO_PATHS = {
  // Golden-orange Maleo crest (casque) flowing tangentially from the crown down into the brow
  crest:
    'M 326 232 C 378 182 396 132 352 108 C 438 68 552 80 618 156 C 648 190 668 238 682 292 C 612 246 534 214 446 212 C 402 211 360 218 326 232 Z',
  // Luminous upper highlight plane along the Maleo crest
  crestHighlight:
    'M 384 110 C 458 84 548 96 606 162 C 632 192 650 228 664 268 C 618 212 548 148 464 134 C 432 128 404 124 384 110 Z',
  // Rich dark charcoal Maleo head, silky arched nape, and cohesive lower silhouette (no stray tail notch)
  body:
    'M 326 232 C 432 196 554 212 674 296 C 642 324 596 332 544 336 C 444 358 378 424 374 508 C 370 588 438 634 448 712 C 454 772 414 840 342 878 C 362 832 364 786 344 736 C 258 680 206 592 212 480 C 218 366 260 274 326 232 Z',
  // Sleek metallic nape highlight following the crown & back of neck
  neckSheen:
    'M 332 246 C 394 224 464 224 522 242 C 442 240 370 262 316 322 C 264 380 242 456 244 530 C 226 452 238 364 280 298 C 296 274 312 256 332 246 Z',
  // Sculpted lower-left folded wing tucked cleanly inside the viewfinder frame
  wingBase:
    'M 264 542 C 198 580 162 648 168 726 C 174 798 238 846 318 844 C 378 842 430 792 438 728 C 446 670 406 614 356 576 C 328 554 296 538 264 542 Z',
  // Upper sculpted wing feather fold
  wingFoldUpper:
    'M 268 556 C 222 584 192 634 192 694 C 228 652 292 620 362 618 C 338 584 304 562 268 556 Z',
  // Secondary lower wing feather contour
  wingFoldLower:
    'M 196 732 C 242 688 312 664 388 674 C 366 714 318 752 256 766 C 228 772 206 756 196 732 Z',
  // Iconic golden-orange S-curve chest contour embracing the camera lens with generous 9-o'clock clearance
  chestCurve:
    'M 632 330 C 528 332 442 380 404 452 C 370 516 394 576 444 630 C 494 684 510 748 468 814 C 434 868 370 894 316 898 C 380 866 420 818 424 760 C 428 704 382 656 346 600 C 308 542 320 454 380 396 C 438 340 536 314 632 330 Z',
  // Luminous inner highlight on the S-curve breast
  chestHighlight:
    'M 578 334 C 500 342 430 384 396 446 C 372 492 378 542 410 584 C 354 536 350 456 396 406 C 442 358 508 334 578 334 Z',
  // Aerodynamic sculpted beak hugging the upper-right rim of the lens
  beakUpper:
    'M 534 318 C 598 286 678 286 734 326 C 756 342 772 362 782 386 C 726 350 648 328 564 326 C 552 326 542 323 534 318 Z',
  beakLower:
    'M 564 326 C 642 328 714 348 778 386 C 722 366 650 348 580 342 C 570 341 562 334 564 326 Z',
  // Sleek geometric camera viewfinder brackets with unobstructed perimeter clearance
  brackets: [
    'M 112 256 L 112 156 C 112 132 132 112 156 112 L 256 112',
    'M 768 112 L 868 112 C 892 112 912 132 912 156 L 912 256',
    'M 912 768 L 912 868 C 912 892 892 912 868 912 L 768 912',
    'M 256 912 L 156 912 C 132 912 112 892 112 868 L 112 768',
  ],
} as const;

/**
 * Builds a complete, standalone, 1:1 transparent-background SVG document string.
 * Contains ZERO background fill, ZERO text/typography, ZERO watermarks.
 */
export function buildStandaloneSvg(
  config: LogoConfig,
  now: Date = new Date(),
  idPrefix: string = 'mlo'
): string {
  const { cx, cy } = LENS_CENTER;
  const angles = getClockAngles(config.clockPreset, now);
  const isMono = config.variant === 'monochrome';
  const isMicro = config.variant === 'micro';
  const isFlat = config.finish === 'flat';
  const showBrackets = config.variant === 'signature';
  const monoInk = config.monochromeColor || '#0B1324';

  const minuteLen = isMicro ? 124 : 128;
  const hourLen = isMicro ? 88 : 92;
  const minuteEnd = polarToCartesian(cx, cy, minuteLen, angles.minuteDeg);
  const hourEnd = polarToCartesian(cx, cy, hourLen, angles.hourDeg);

  const tickOuter = isMicro ? 196 : 196;
  const tickInner = isMicro ? 166 : 170;
  const tickStroke = isMicro ? 24 : 18;
  const handMinuteStroke = isMicro ? 26 : 20;
  const handHourStroke = isMicro ? 30 : 24;

  const p = (name: string) => `${idPrefix}-${name}`;

  if (isMono) {
    // Android 13+ Material You Monochrome silhouette — pure transparent background, single ink + cutout negative space
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024" fill="none">
  <defs>
    <mask id="${p('mono-dial-cutout')}">
      <rect width="1024" height="1024" fill="white" />
      <circle cx="${cx}" cy="${cy}" r="228" fill="black" />
    </mask>
    <mask id="${p('mono-eye-cutout')}">
      <rect width="1024" height="1024" fill="white" />
      <circle cx="514" cy="282" r="32" fill="black" />
    </mask>
  </defs>
  <g fill="${monoInk}">
    <circle cx="${cx}" cy="${cy}" r="292" mask="url(#${p('mono-dial-cutout')})" />
    <path d="${MALEO_PATHS.crest}" />
    <path d="${MALEO_PATHS.body}" mask="url(#${p('mono-eye-cutout')})" />
    <circle cx="514" cy="282" r="16" />
    <path d="${MALEO_PATHS.wingBase}" />
    <path d="${MALEO_PATHS.beakUpper}" />
    <path d="${MALEO_PATHS.chestCurve}" opacity="0.72" />
  </g>
  <g stroke="${monoInk}" stroke-linecap="round">
    <line x1="${cx}" y1="${cy - tickOuter}" x2="${cx}" y2="${cy - tickInner}" stroke-width="${tickStroke}" />
    <line x1="${cx + tickOuter}" y1="${cy}" x2="${cx + tickInner}" y2="${cy}" stroke-width="${tickStroke}" />
    <line x1="${cx}" y1="${cy + tickOuter}" x2="${cx}" y2="${cy + tickInner}" stroke-width="${tickStroke}" />
    <line x1="${cx - tickOuter}" y1="${cy}" x2="${cx - tickInner}" y2="${cy}" stroke-width="${tickStroke}" />
    <line x1="${cx}" y1="${cy}" x2="${minuteEnd.x}" y2="${minuteEnd.y}" stroke-width="${handMinuteStroke}" />
    <line x1="${cx}" y1="${cy}" x2="${hourEnd.x}" y2="${hourEnd.y}" stroke-width="${handHourStroke}" />
    <circle cx="${cx}" cy="${cy}" r="26" fill="${monoInk}" stroke="none" />
  </g>
</svg>`;
  }

  const crestFill = isFlat ? '#FFA800' : `url(#${p('crest-grad')})`;
  const bodyFill = isFlat ? '#151D2E' : `url(#${p('charcoal-grad')})`;
  const wingFill = isFlat ? '#1B2538' : `url(#${p('wing-grad')})`;
  const chestFill = isFlat ? '#FFB800' : `url(#${p('chest-grad')})`;
  const bezelFill = isFlat ? '#0D6EFD' : `url(#${p('bezel-grad')})`;
  const dialFill = isFlat ? '#06142E' : `url(#${p('dial-grad')})`;
  const beakTopFill = isFlat ? '#CBD5E1' : `url(#${p('beak-grad')})`;
  const bracketStroke = isFlat ? '#0D6EFD' : `url(#${p('bracket-grad')})`;

  const defs = `<defs>
    <linearGradient id="${p('crest-grad')}" x1="360" y1="100" x2="670" y2="290" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FF6B00" />
      <stop offset="52%" stop-color="#FFB800" />
      <stop offset="100%" stop-color="#FFE047" />
    </linearGradient>
    <linearGradient id="${p('crest-sheen')}" x1="400" y1="90" x2="640" y2="245" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFF3A1" stop-opacity="0.72" />
      <stop offset="100%" stop-color="#FFD000" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="${p('chest-grad')}" x1="340" y1="360" x2="480" y2="880" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFD93D" />
      <stop offset="48%" stop-color="#FFB000" />
      <stop offset="100%" stop-color="#F95D00" />
    </linearGradient>
    <linearGradient id="${p('charcoal-grad')}" x1="210" y1="220" x2="540" y2="860" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#222E44" />
      <stop offset="45%" stop-color="#131B2B" />
      <stop offset="100%" stop-color="#0A0F1A" />
    </linearGradient>
    <linearGradient id="${p('wing-grad')}" x1="165" y1="540" x2="430" y2="840" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#25334C" />
      <stop offset="55%" stop-color="#141C2D" />
      <stop offset="100%" stop-color="#0B111E" />
    </linearGradient>
    <linearGradient id="${p('nape-sheen')}" x1="220" y1="240" x2="480" y2="460" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#CBD5E1" stop-opacity="0.58" />
      <stop offset="55%" stop-color="#64748B" stop-opacity="0.22" />
      <stop offset="100%" stop-color="#1E293B" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="${p('beak-grad')}" x1="534" y1="294" x2="780" y2="384" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F8FAFC" />
      <stop offset="55%" stop-color="#CBD5E1" />
      <stop offset="100%" stop-color="#64748B" />
    </linearGradient>
    <linearGradient id="${p('bezel-grad')}" x1="420" y1="270" x2="880" y2="820" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0B2D6E" />
      <stop offset="38%" stop-color="#0D6EFD" />
      <stop offset="68%" stop-color="#22D3EE" />
      <stop offset="100%" stop-color="#072252" />
    </linearGradient>
    <linearGradient id="${p('bezel-rim')}" x1="880" y1="340" x2="540" y2="820" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#7DD3FC" stop-opacity="0.92" />
      <stop offset="50%" stop-color="#22D3EE" stop-opacity="0.35" />
      <stop offset="100%" stop-color="#0D6EFD" stop-opacity="0.75" />
    </linearGradient>
    <radialGradient id="${p('dial-grad')}" cx="584" cy="512" r="248" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0E2A5C" />
      <stop offset="58%" stop-color="#071836" />
      <stop offset="100%" stop-color="#040D1F" />
    </radialGradient>
    <linearGradient id="${p('glass-arc')}" x1="460" y1="360" x2="780" y2="740" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.32" />
      <stop offset="45%" stop-color="#0D6EFD" stop-opacity="0.08" />
      <stop offset="100%" stop-color="#22D3EE" stop-opacity="0.28" />
    </linearGradient>
    <linearGradient id="${p('hand-grad')}" x1="${cx}" y1="${cy - 150}" x2="${cx + 120}" y2="${cy + 40}" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#D8E4F2" />
    </linearGradient>
    <linearGradient id="${p('bracket-grad')}" x1="112" y1="112" x2="912" y2="912" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#1D4ED8" />
      <stop offset="50%" stop-color="#0EA5E9" />
      <stop offset="100%" stop-color="#22D3EE" />
    </linearGradient>
    <clipPath id="${p('dial-clip')}">
      <circle cx="${cx}" cy="${cy}" r="222" />
    </clipPath>
  </defs>`;

  const bracketsMarkup = showBrackets
    ? `  <g stroke="${bracketStroke}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" fill="none">
    ${MALEO_PATHS.brackets.map((d) => `<path d="${d}" />`).join('\n    ')}
  </g>`
    : '';

  const studioHighlights = isFlat
    ? ''
    : `
    <circle cx="${cx}" cy="${cy}" r="286" stroke="url(#${p('bezel-rim')})" stroke-width="6" fill="none" />
    <circle cx="${cx}" cy="${cy}" r="244" stroke="#040D1F" stroke-width="10" fill="none" opacity="0.65" />`;

  const glassDetails =
    isFlat || isMicro
      ? `    <circle cx="${cx}" cy="${cy}" r="204" stroke="#1E40AF" stroke-width="3" opacity="0.45" fill="none" />`
      : `    <g clip-path="url(#${p('dial-clip')})">
      <circle cx="${cx}" cy="${cy}" r="206" stroke="url(#${p('glass-arc')})" stroke-width="18" fill="none" />
      <circle cx="${cx}" cy="${cy}" r="140" stroke="#38BDF8" stroke-width="2" opacity="0.18" fill="none" />
      <path d="M 412 436 C 468 356 592 324 704 358 C 618 378 514 434 452 518 Z" fill="#7DD3FC" opacity="0.12" />
      <path d="M 520 756 C 646 774 762 708 812 598 C 824 680 756 768 648 784 C 600 792 554 778 520 756 Z" fill="#22D3EE" opacity="0.22" />
    </g>`;

  const crestSheenMarkup =
    isFlat || isMicro ? '' : `\n    <path d="${MALEO_PATHS.crestHighlight}" fill="url(#${p('crest-sheen')})" />`;

  const birdSheenMarkup =
    isFlat || isMicro
      ? ''
      : `\n    <path d="${MALEO_PATHS.neckSheen}" fill="url(#${p('nape-sheen')})" />
    <path d="${MALEO_PATHS.wingFoldUpper}" fill="#334666" opacity="0.48" />
    <path d="${MALEO_PATHS.wingFoldLower}" fill="#1E2C44" opacity="0.62" />
    <path d="${MALEO_PATHS.chestHighlight}" fill="#FFF199" opacity="0.42" />`;

  const eyeDetails = isMicro
    ? `    <circle cx="516" cy="284" r="34" fill="#0A1220" />
    <circle cx="508" cy="276" r="12" fill="#FFFFFF" />`
    : `    <circle cx="516" cy="284" r="34" fill="#070D18" stroke="#38BDF8" stroke-width="4" stroke-opacity="0.55" />
    <circle cx="516" cy="284" r="24" fill="#030711" />
    <circle cx="507" cy="275" r="9.5" fill="#FFFFFF" />
    <circle cx="527" cy="295" r="3.5" fill="#7DD3FC" opacity="0.85" />`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024" fill="none">
  ${defs}
  <!-- Layer 1: Optional Camera Viewfinder Brackets -->
${bracketsMarkup}
  <!-- Layer 2: Precision Camera Lens Barrel & Optical Dial -->
  <g>
    <circle cx="${cx}" cy="${cy}" r="292" fill="${bezelFill}" />${studioHighlights}
    <circle cx="${cx}" cy="${cy}" r="224" fill="${dialFill}" />
${glassDetails}
  </g>
  <!-- Layer 3: Timestamp Clock Indices & Hands -->
  <g stroke-linecap="round">
    <line x1="${cx}" y1="${cy - tickOuter}" x2="${cx}" y2="${cy - tickInner}" stroke="#E2E8F0" stroke-width="${tickStroke}" />
    <line x1="${cx + tickOuter}" y1="${cy}" x2="${cx + tickInner}" y2="${cy}" stroke="#E2E8F0" stroke-width="${tickStroke}" />
    <line x1="${cx}" y1="${cy + tickOuter}" x2="${cx}" y2="${cy + tickInner}" stroke="#E2E8F0" stroke-width="${tickStroke}" />
    <line x1="${cx - tickOuter}" y1="${cy}" x2="${cx - tickInner}" y2="${cy}" stroke="#E2E8F0" stroke-width="${tickStroke}" />
    <line x1="${cx}" y1="${cy}" x2="${minuteEnd.x}" y2="${minuteEnd.y}" stroke="${isFlat ? '#FFFFFF' : `url(#${p('hand-grad')})`}" stroke-width="${handMinuteStroke}" />
    <line x1="${cx}" y1="${cy}" x2="${hourEnd.x}" y2="${hourEnd.y}" stroke="${isFlat ? '#FFFFFF' : `url(#${p('hand-grad')})`}" stroke-width="${handHourStroke}" />
    <circle cx="${cx}" cy="${cy}" r="26" fill="#FFFFFF" />
    <circle cx="${cx}" cy="${cy}" r="10" fill="#0B2D6E" />
  </g>
  <!-- Layer 4: Sulawesi Maleo Bird Silhouette -->
  <g>
    <path d="${MALEO_PATHS.crest}" fill="${crestFill}" />${crestSheenMarkup}
    <path d="${MALEO_PATHS.body}" fill="${bodyFill}" />
    <path d="${MALEO_PATHS.wingBase}" fill="${wingFill}" />
    <path d="${MALEO_PATHS.chestCurve}" fill="${chestFill}" />${birdSheenMarkup}
    <path d="${MALEO_PATHS.beakUpper}" fill="${beakTopFill}" />
    <path d="${MALEO_PATHS.beakLower}" fill="#334155" />
${eyeDetails}
  </g>
</svg>`;
}

/**
 * Generates an Android Studio ready VectorDrawable XML (108dp adaptive foreground canvas).
 */
export function buildAndroidVectorXml(config: LogoConfig, now: Date = new Date()): string {
  const { cx, cy } = LENS_CENTER;
  const angles = getClockAngles(config.clockPreset, now);
  const minuteEnd = polarToCartesian(cx, cy, 136, angles.minuteDeg);
  const hourEnd = polarToCartesian(cx, cy, 96, angles.hourDeg);
  const isMono = config.variant === 'monochrome';

  const circlePath = (x: number, y: number, r: number) =>
    `M ${x - r},${y} a ${r},${r} 0 1,0 ${r * 2},0 a ${r},${r} 0 1,0 ${-r * 2},0`;

  const monoColor = config.monochromeColor || '#0B1324';

  return `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="1024"
    android:viewportHeight="1024">
    <!-- Adaptive Safe Zone Transform (scaled to 66% inside 108dp canvas) -->
    <group
        android:pivotX="512"
        android:pivotY="512"
        android:scaleX="0.66"
        android:scaleY="0.66">
        <!-- Camera Lens Outer Ring -->
        <path
            android:pathData="${circlePath(cx, cy, 292)}"
            android:fillColor="${isMono ? monoColor : '#0D6EFD'}" />
        <!-- Deep Navy Optical Cavity -->
        <path
            android:pathData="${circlePath(cx, cy, 224)}"
            android:fillColor="${isMono ? '#00000000' : '#06142E'}" />
        <!-- Timestamp Cardinal Indices -->
        <path
            android:pathData="M ${cx} ${cy - 192} L ${cx} ${cy - 160} M ${cx + 192} ${cy} L ${cx + 160} ${cy} M ${cx} ${cy + 192} L ${cx} ${cy + 160} M ${cx - 192} ${cy} L ${cx - 160} ${cy}"
            android:strokeColor="${isMono ? monoColor : '#E2E8F0'}"
            android:strokeWidth="20"
            android:strokeLineCap="round" />
        <!-- Timestamp Clock Hands -->
        <path
            android:pathData="M ${cx} ${cy} L ${minuteEnd.x} ${minuteEnd.y}"
            android:strokeColor="${isMono ? monoColor : '#FFFFFF'}"
            android:strokeWidth="22"
            android:strokeLineCap="round" />
        <path
            android:pathData="M ${cx} ${cy} L ${hourEnd.x} ${hourEnd.y}"
            android:strokeColor="${isMono ? monoColor : '#FFFFFF'}"
            android:strokeWidth="24"
            android:strokeLineCap="round" />
        <path
            android:pathData="${circlePath(cx, cy, 26)}"
            android:fillColor="${isMono ? monoColor : '#FFFFFF'}" />
        <!-- Maleo Crest -->
        <path
            android:pathData="${MALEO_PATHS.crest}"
            android:fillColor="${isMono ? monoColor : '#FFB800'}" />
        <!-- Maleo Body & Wing -->
        <path
            android:pathData="${MALEO_PATHS.body}"
            android:fillColor="${isMono ? monoColor : '#121826'}" />
        <path
            android:pathData="${MALEO_PATHS.wingBase}"
            android:fillColor="${isMono ? monoColor : '#1B2538'}" />
        <!-- Maleo Golden S-Curve Chest -->
        <path
            android:pathData="${MALEO_PATHS.chestCurve}"
            android:fillColor="${isMono ? monoColor : '#FF9500'}" />
        <!-- Sculpted Beak -->
        <path
            android:pathData="${MALEO_PATHS.beakUpper}"
            android:fillColor="${isMono ? monoColor : '#CBD5E1'}" />
        <!-- Maleo Eye -->
        <path
            android:pathData="${circlePath(516, 284, 30)}"
            android:fillColor="${isMono ? '#FFFFFF' : '#050912'}" />
        <path
            android:pathData="${circlePath(507, 275, 10)}"
            android:fillColor="#FFFFFF" />
    </group>
</vector>
`;
}
