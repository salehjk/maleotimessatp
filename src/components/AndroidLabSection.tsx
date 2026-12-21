import { useState } from 'react';
import { AdaptiveBgPreset, AdaptiveMask, LogoConfig } from '../logo/types';
import { MaleoLogo } from './MaleoLogo';

interface AndroidLabSectionProps {
  config: LogoConfig;
  now: Date;
}

const MASKS: { id: AdaptiveMask; label: string; radiusClass: string }[] = [
  { id: 'squircle', label: 'Squircle', radiusClass: 'rounded-[26%]' },
  { id: 'circle', label: 'Circle', radiusClass: 'rounded-full' },
  { id: 'rounded', label: 'Rounded Square', radiusClass: 'rounded-[18%]' },
  { id: 'teardrop', label: 'Teardrop', radiusClass: 'rounded-tl-full rounded-tr-full rounded-bl-full rounded-br-[12%]' },
];

const ADAPTIVE_BGS: { id: AdaptiveBgPreset; label: string; bgClass: string; isDark: boolean }[] = [
  { id: 'deep-navy', label: 'Deep Navy', bgClass: 'bg-[#06142E]', isDark: true },
  { id: 'charcoal', label: 'Charcoal', bgClass: 'bg-[#121826]', isDark: true },
  { id: 'pure-white', label: 'Pure White', bgClass: 'bg-white border border-slate-200', isDark: false },
  { id: 'electric-cobalt', label: 'Electric Blue', bgClass: 'bg-[#0B3B8C]', isDark: true },
];

const SCALE_CHECKS = [
  { px: 144, label: '144px', role: 'xxhdpi' },
  { px: 96, label: '96px', role: 'xhdpi' },
  { px: 72, label: '72px', role: 'hdpi' },
  { px: 48, label: '48px', role: 'Launcher' },
  { px: 36, label: '36px', role: 'Drawer' },
  { px: 24, label: '24px', role: 'Status' },
];

export function AndroidLabSection({ config, now }: AndroidLabSectionProps) {
  const [mask, setMask] = useState<AdaptiveMask>('squircle');
  const [plate, setPlate] = useState<AdaptiveBgPreset>('deep-navy');

  const activeMask = MASKS.find((m) => m.id === mask) ?? MASKS[0];
  const activePlate = ADAPTIVE_BGS.find((b) => b.id === plate) ?? ADAPTIVE_BGS[0];

  const adaptiveLogoConfig: LogoConfig =
    config.variant === 'monochrome'
      ? { ...config, monochromeColor: activePlate.isDark ? '#F8FAFC' : '#06142E' }
      : config;

  return (
    <section id="android-lab" className="scroll-mt-20 border-t border-slate-200/80 bg-white py-16">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-100">
          <div className="max-w-xl">
            <div className="text-xs font-medium text-slate-500">
              Android Adaptive System · Optical Micro-Scale Audit
            </div>
            <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#06142E]">
              Launcher Masks & Small-Size Legibility
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Inspect how the transparent foreground symbol sits inside Android adaptive masks, home screen grids,
              and 24px status sizes without losing the Maleo crest or clock hands.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Android adaptive mask">
              {MASKS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMask(m.id)}
                  aria-pressed={mask === m.id}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mask === m.id ? 'bg-white text-[#06142E] shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Adaptive plate color">
              {ADAPTIVE_BGS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setPlate(b.id)}
                  aria-pressed={plate === b.id}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    plate === b.id ? 'bg-white text-[#06142E] shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Micro-Scale Legibility Ladder */}
          <div className="lg:col-span-8 bg-[#F6F8FB] border border-slate-200/80 rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4 mb-6">
              <h3 className="text-base font-semibold text-[#06142E]">Optical Scale Ladder</h3>
              <span className="text-xs font-mono text-slate-500">
                {activeMask.label} · {activePlate.label}
              </span>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-6 py-4">
              {SCALE_CHECKS.map((item) => (
                <div key={item.px} className="flex flex-col items-center gap-3">
                  <div
                    style={{ width: item.px, height: item.px }}
                    className={`flex items-center justify-center p-[14%] shadow-sm transition-all duration-200 ${activeMask.radiusClass} ${activePlate.bgClass}`}
                  >
                    <MaleoLogo config={adaptiveLogoConfig} now={now} className="w-full h-full" />
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-mono font-medium text-[#06142E] tabular-nums">{item.label}</div>
                    <div className="text-[11px] text-slate-500">{item.role}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600">
              <div>
                <span className="font-semibold text-[#06142E]">48dp Launcher Clarity</span>
                <p className="mt-1">Golden crest and crisp white clock hands stay distinct against deep navy glass.</p>
              </div>
              <div>
                <span className="font-semibold text-[#06142E]">Adaptive Safe Zone</span>
                <p className="mt-1">Centered 1:1 silhouette clears 66dp circular mask crops without clipping.</p>
              </div>
              <div>
                <span className="font-semibold text-[#06142E]">True Alpha Edges</span>
                <p className="mt-1">Zero white halo or dark outline artifacts on light, dark, or wallpaper tiles.</p>
              </div>
            </div>
          </div>

          {/* Android Splash & Launcher Context Preview */}
          <div className="lg:col-span-4 bg-[#06142E] rounded-2xl p-6 sm:p-7 text-white flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="font-medium text-white">Android 12+ Splash Preview</span>
              <span className="font-mono">288dp Center Mark</span>
            </div>

            <div className="my-8 flex flex-col items-center justify-center">
              <div className="w-40 h-40 rounded-[36px] bg-[#0B214A]/65 border border-white/10 flex items-center justify-center p-5">
                <MaleoLogo
                  config={config.variant === 'monochrome' ? { ...config, monochromeColor: '#FFFFFF' } : config}
                  now={now}
                  className="w-full h-full"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
              <span>Transparent Standalone Symbol</span>
              <span className="font-mono text-sky-300">No Text · 1:1</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
