import { useId } from 'react';
import { getClockAngles, LENS_CENTER, MALEO_PATHS, polarToCartesian } from '../logo/geometry';
import { LogoConfig } from '../logo/types';

interface MaleoLogoProps {
  config: LogoConfig;
  now?: Date;
  className?: string;
  size?: number;
  title?: string;
}

export function MaleoLogo({
  config,
  now = new Date(),
  className = '',
  size,
  title = 'Maleo Sulawesi Timestamp Camera App Icon',
}: MaleoLogoProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const p = (name: string) => `${uid}-${name}`;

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

  const tickOuter = 196;
  const tickInner = isMicro ? 166 : 170;
  const tickStroke = isMicro ? 24 : 18;
  const handMinuteStroke = isMicro ? 26 : 20;
  const handHourStroke = isMicro ? 30 : 24;

  const sizeProps = size ? { width: size, height: size } : {};

  if (isMono) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1024 1024"
        fill="none"
        role="img"
        aria-label={title}
        className={className}
        {...sizeProps}
      >
        <defs>
          <mask id={p('mono-dial-cutout')}>
            <rect width="1024" height="1024" fill="white" />
            <circle cx={cx} cy={cy} r="228" fill="black" />
          </mask>
          <mask id={p('mono-eye-cutout')}>
            <rect width="1024" height="1024" fill="white" />
            <circle cx="514" cy="282" r="32" fill="black" />
          </mask>
        </defs>
        <g fill={monoInk}>
          <circle cx={cx} cy={cy} r="292" mask={`url(#${p('mono-dial-cutout')})`} />
          <path d={MALEO_PATHS.crest} />
          <path d={MALEO_PATHS.body} mask={`url(#${p('mono-eye-cutout')})`} />
          <circle cx="514" cy="282" r="16" />
          <path d={MALEO_PATHS.wingBase} />
          <path d={MALEO_PATHS.beakUpper} />
          <path d={MALEO_PATHS.chestCurve} opacity="0.72" />
        </g>
        <g stroke={monoInk} strokeLinecap="round">
          <line x1={cx} y1={cy - tickOuter} x2={cx} y2={cy - tickInner} strokeWidth={tickStroke} />
          <line x1={cx + tickOuter} y1={cy} x2={cx + tickInner} y2={cy} strokeWidth={tickStroke} />
          <line x1={cx} y1={cy + tickOuter} x2={cx} y2={cy + tickInner} strokeWidth={tickStroke} />
          <line x1={cx - tickOuter} y1={cy} x2={cx - tickInner} y2={cy} strokeWidth={tickStroke} />
          <line x1={cx} y1={cy} x2={minuteEnd.x} y2={minuteEnd.y} strokeWidth={handMinuteStroke} />
          <line x1={cx} y1={cy} x2={hourEnd.x} y2={hourEnd.y} strokeWidth={handHourStroke} />
          <circle cx={cx} cy={cy} r="26" fill={monoInk} stroke="none" />
        </g>
      </svg>
    );
  }

  const crestFill = isFlat ? '#FFA800' : `url(#${p('crest-grad')})`;
  const bodyFill = isFlat ? '#151D2E' : `url(#${p('charcoal-grad')})`;
  const wingFill = isFlat ? '#1B2538' : `url(#${p('wing-grad')})`;
  const chestFill = isFlat ? '#FFB800' : `url(#${p('chest-grad')})`;
  const bezelFill = isFlat ? '#0D6EFD' : `url(#${p('bezel-grad')})`;
  const dialFill = isFlat ? '#06142E' : `url(#${p('dial-grad')})`;
  const beakTopFill = isFlat ? '#CBD5E1' : `url(#${p('beak-grad')})`;
  const bracketStroke = isFlat ? '#0D6EFD' : `url(#${p('bracket-grad')})`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1024 1024"
      fill="none"
      role="img"
      aria-label={title}
      className={className}
      {...sizeProps}
    >
      <defs>
        <linearGradient id={p('crest-grad')} x1="360" y1="100" x2="670" y2="290" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF6B00" />
          <stop offset="52%" stopColor="#FFB800" />
          <stop offset="100%" stopColor="#FFE047" />
        </linearGradient>
        <linearGradient id={p('crest-sheen')} x1="400" y1="90" x2="640" y2="245" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF3A1" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#FFD000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={p('chest-grad')} x1="340" y1="360" x2="480" y2="880" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD93D" />
          <stop offset="48%" stopColor="#FFB000" />
          <stop offset="100%" stopColor="#F95D00" />
        </linearGradient>
        <linearGradient id={p('charcoal-grad')} x1="210" y1="220" x2="540" y2="860" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#222E44" />
          <stop offset="45%" stopColor="#131B2B" />
          <stop offset="100%" stopColor="#0A0F1A" />
        </linearGradient>
        <linearGradient id={p('wing-grad')} x1="165" y1="540" x2="430" y2="840" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#25334C" />
          <stop offset="55%" stopColor="#141C2D" />
          <stop offset="100%" stopColor="#0B111E" />
        </linearGradient>
        <linearGradient id={p('nape-sheen')} x1="220" y1="240" x2="480" y2="460" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#CBD5E1" stopOpacity="0.58" />
          <stop offset="55%" stopColor="#64748B" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#1E293B" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={p('beak-grad')} x1="534" y1="294" x2="780" y2="384" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="55%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id={p('bezel-grad')} x1="420" y1="270" x2="880" y2="820" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0B2D6E" />
          <stop offset="38%" stopColor="#0D6EFD" />
          <stop offset="68%" stopColor="#22D3EE" />
          <stop offset="100%" stopColor="#072252" />
        </linearGradient>
        <linearGradient id={p('bezel-rim')} x1="880" y1="340" x2="540" y2="820" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.92" />
          <stop offset="50%" stopColor="#22D3EE" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#0D6EFD" stopOpacity="0.75" />
        </linearGradient>
        <radialGradient id={p('dial-grad')} cx="584" cy="512" r="248" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0E2A5C" />
          <stop offset="58%" stopColor="#071836" />
          <stop offset="100%" stopColor="#040D1F" />
        </radialGradient>
        <linearGradient id={p('glass-arc')} x1="460" y1="360" x2="780" y2="740" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.32" />
          <stop offset="45%" stopColor="#0D6EFD" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={p('hand-grad')} x1={cx} y1={cy - 150} x2={cx + 120} y2={cy + 40} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#D8E4F2" />
        </linearGradient>
        <linearGradient id={p('bracket-grad')} x1="112" y1="112" x2="912" y2="912" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1D4ED8" />
          <stop offset="50%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
        <clipPath id={p('dial-clip')}>
          <circle cx={cx} cy={cy} r="222" />
        </clipPath>
      </defs>

      {showBrackets && (
        <g stroke={bracketStroke} strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" fill="none">
          {MALEO_PATHS.brackets.map((d, idx) => (
            <path key={idx} d={d} />
          ))}
        </g>
      )}

      <g>
        <circle cx={cx} cy={cy} r="292" fill={bezelFill} />
        {!isFlat && (
          <>
            <circle cx={cx} cy={cy} r="286" stroke={`url(#${p('bezel-rim')})`} strokeWidth="6" fill="none" />
            <circle cx={cx} cy={cy} r="244" stroke="#040D1F" strokeWidth="10" fill="none" opacity="0.65" />
          </>
        )}
        <circle cx={cx} cy={cy} r="224" fill={dialFill} />

        {isFlat || isMicro ? (
          <circle cx={cx} cy={cy} r="204" stroke="#1E40AF" strokeWidth="3" opacity="0.45" fill="none" />
        ) : (
          <g clipPath={`url(#${p('dial-clip')})`}>
            <circle cx={cx} cy={cy} r="206" stroke={`url(#${p('glass-arc')})`} strokeWidth="18" fill="none" />
            <circle cx={cx} cy={cy} r="140" stroke="#38BDF8" strokeWidth="2" opacity="0.18" fill="none" />
            <path
              d="M 412 436 C 468 356 592 324 704 358 C 618 378 514 434 452 518 Z"
              fill="#7DD3FC"
              opacity="0.12"
            />
            <path
              d="M 520 756 C 646 774 762 708 812 598 C 824 680 756 768 648 784 C 600 792 554 778 520 756 Z"
              fill="#22D3EE"
              opacity="0.22"
            />
          </g>
        )}
      </g>

      <g strokeLinecap="round">
        <line x1={cx} y1={cy - tickOuter} x2={cx} y2={cy - tickInner} stroke="#E2E8F0" strokeWidth={tickStroke} />
        <line x1={cx + tickOuter} y1={cy} x2={cx + tickInner} y2={cy} stroke="#E2E8F0" strokeWidth={tickStroke} />
        <line x1={cx} y1={cy + tickOuter} x2={cx} y2={cy + tickInner} stroke="#E2E8F0" strokeWidth={tickStroke} />
        <line x1={cx - tickOuter} y1={cy} x2={cx - tickInner} y2={cy} stroke="#E2E8F0" strokeWidth={tickStroke} />
        <line
          x1={cx}
          y1={cy}
          x2={minuteEnd.x}
          y2={minuteEnd.y}
          stroke={isFlat ? '#FFFFFF' : `url(#${p('hand-grad')})`}
          strokeWidth={handMinuteStroke}
        />
        <line
          x1={cx}
          y1={cy}
          x2={hourEnd.x}
          y2={hourEnd.y}
          stroke={isFlat ? '#FFFFFF' : `url(#${p('hand-grad')})`}
          strokeWidth={handHourStroke}
        />
        <circle cx={cx} cy={cy} r="26" fill="#FFFFFF" />
        <circle cx={cx} cy={cy} r="10" fill="#0B2D6E" />
      </g>

      <g>
        <path d={MALEO_PATHS.crest} fill={crestFill} />
        {!isFlat && !isMicro && <path d={MALEO_PATHS.crestHighlight} fill={`url(#${p('crest-sheen')})`} />}
        <path d={MALEO_PATHS.body} fill={bodyFill} />
        <path d={MALEO_PATHS.wingBase} fill={wingFill} />
        <path d={MALEO_PATHS.chestCurve} fill={chestFill} />
        {!isFlat && !isMicro && (
          <>
            <path d={MALEO_PATHS.neckSheen} fill={`url(#${p('nape-sheen')})`} />
            <path d={MALEO_PATHS.wingFoldUpper} fill="#334666" opacity="0.48" />
            <path d={MALEO_PATHS.wingFoldLower} fill="#1E2C44" opacity="0.62" />
            <path d={MALEO_PATHS.chestHighlight} fill="#FFF199" opacity="0.42" />
          </>
        )}
        <path d={MALEO_PATHS.beakUpper} fill={beakTopFill} />
        <path d={MALEO_PATHS.beakLower} fill="#334155" />
        {isMicro ? (
          <>
            <circle cx="516" cy="284" r="34" fill="#0A1220" />
            <circle cx="508" cy="276" r="12" fill="#FFFFFF" />
          </>
        ) : (
          <>
            <circle cx="516" cy="284" r="34" fill="#070D18" stroke="#38BDF8" strokeWidth="4" strokeOpacity="0.55" />
            <circle cx="516" cy="284" r="24" fill="#030711" />
            <circle cx="507" cy="275" r="9.5" fill="#FFFFFF" />
            <circle cx="527" cy="295" r="3.5" fill="#7DD3FC" opacity="0.85" />
          </>
        )}
      </g>
    </svg>
  );
}
