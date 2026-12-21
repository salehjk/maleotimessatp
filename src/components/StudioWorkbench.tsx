import { useState } from 'react';
import { Check, Code2, Columns2, Download, Grid, Layers } from 'lucide-react';
import { getClockAngles } from '../logo/geometry';
import {
  BackdropMode,
  ClockPreset,
  EXPORT_SPECS,
  ExportSpec,
  LogoConfig,
  LogoFinish,
  LogoVariant,
} from '../logo/types';
import { MaleoLogo } from './MaleoLogo';

interface StudioWorkbenchProps {
  config: LogoConfig;
  now: Date;
  onChangeConfig: (next: Partial<LogoConfig>) => void;
  onExport: (spec: ExportSpec) => Promise<void>;
  exportingId: string | null;
  lastExportMessage: string | null;
}

const BACKDROPS: { id: BackdropMode; label: string; stageClass: string; textClass: string }[] = [
  { id: 'alpha-light', label: 'Alpha', stageClass: 'alpha-checkerboard', textClass: 'text-slate-600' },
  { id: 'alpha-dark', label: 'Dark Alpha', stageClass: 'alpha-checkerboard-dark', textClass: 'text-slate-300' },
  { id: 'navy', label: 'Navy', stageClass: 'bg-[#06142E]', textClass: 'text-slate-300' },
  { id: 'white', label: 'White', stageClass: 'bg-white', textClass: 'text-slate-600' },
  { id: 'obsidian', label: 'Obsidian', stageClass: 'bg-[#090D16]', textClass: 'text-slate-300' },
];

const VARIANTS: { id: LogoVariant; label: string; hint: string }[] = [
  { id: 'signature', label: 'Signature', hint: 'Balanced Maleo mark with precision viewfinder brackets' },
  { id: 'emblem', label: 'Pure Emblem', hint: 'Standalone bird, lens, and clock for tight adaptive safe zones' },
  { id: 'micro', label: 'Micro-Scale', hint: 'Reinforced strokes engineered for 24dp–48dp icon clarity' },
  { id: 'monochrome', label: 'Material Mono', hint: 'Android 13+ themed icon silhouette with clean negative space' },
];

const CLOCK_PRESETS: { id: ClockPreset; label: string }[] = [
  { id: 'reference', label: '02:00' },
  { id: 'horology', label: '10:10' },
  { id: 'quarter', label: '12:15' },
  { id: 'live', label: 'Live' },
];

export function StudioWorkbench({
  config,
  now,
  onChangeConfig,
  onExport,
  exportingId,
  lastExportMessage,
}: StudioWorkbenchProps) {
  const [backdrop, setBackdrop] = useState<BackdropMode>('alpha-light');
  const [showKeylines, setShowKeylines] = useState(false);
  const [compareReference, setCompareReference] = useState(false);
  const [refImageError, setRefImageError] = useState(false);

  const activeBackdrop = BACKDROPS.find((b) => b.id === backdrop) ?? BACKDROPS[0];
  const activeVariant = VARIANTS.find((v) => v.id === config.variant) ?? VARIANTS[0];
  const clockInfo = getClockAngles(config.clockPreset, now);

  const masterPngSpec = EXPORT_SPECS.find((s) => s.id === 'png-1024')!;
  const svgSpec = EXPORT_SPECS.find((s) => s.id === 'svg-master')!;
  const xmlSpec = EXPORT_SPECS.find((s) => s.id === 'android-xml')!;

  const effectiveLogoConfig: LogoConfig =
    config.variant === 'monochrome' && (backdrop === 'alpha-dark' || backdrop === 'navy' || backdrop === 'obsidian')
      ? { ...config, monochromeColor: '#F8FAFC' }
      : config;

  return (
    <section id="master-mark" className="scroll-mt-20 max-w-[1280px] mx-auto px-6 lg:px-10 pt-10 pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Left 7 Cols: 1:1 Transparent Icon Stage */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex-1 flex flex-col">
            {/* Stage Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 border-b border-slate-100">
              <div
                className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
                role="group"
                aria-label="Canvas backdrop surface"
              >
                {BACKDROPS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBackdrop(item.id)}
                    aria-pressed={backdrop === item.id}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      backdrop === item.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowKeylines((v) => !v)}
                  aria-pressed={showKeylines}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    showKeylines
                      ? 'bg-[#06142E] text-white border-[#06142E]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" aria-hidden="true" />
                  Keylines
                </button>
                <button
                  type="button"
                  onClick={() => setCompareReference((v) => !v)}
                  aria-pressed={compareReference}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    compareReference
                      ? 'bg-[#0D6EFD] text-white border-[#0D6EFD]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Compare Sketch
                </button>
              </div>
            </div>

            {/* Primary 1:1 Transparent Stage */}
            <div className="mt-4 flex-1 flex items-center justify-center">
              {compareReference ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                  <div className="flex flex-col gap-2">
                    <div className="aspect-square w-full rounded-xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center p-6">
                      {refImageError ? (
                        <div className="text-center text-xs text-slate-500">
                          Reference concept preview unavailable
                        </div>
                      ) : (
                        <img
                          src="/assets/aistudio/image_166ab182.png"
                          alt="Original Maleo concept reference sketch"
                          referrerPolicy="no-referrer"
                          onError={() => setRefImageError(true)}
                          className="w-full h-full object-contain"
                        />
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                      <span className="font-medium text-slate-700">Original Concept Sketch</span>
                      <span>Opaque · Outlined</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div
                      data-testid="master-logo-stage"
                      className={`relative aspect-square w-full rounded-xl border border-slate-200/80 overflow-hidden flex items-center justify-center p-6 ${activeBackdrop.stageClass}`}
                    >
                      <MaleoLogo config={effectiveLogoConfig} now={now} className="w-full h-full" />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                      <span className="font-medium text-[#06142E]">Refined Vector Master</span>
                      <span>1:1 True Alpha · Vector</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  data-testid="master-logo-stage"
                  className={`relative aspect-square w-full max-w-[540px] rounded-xl border border-slate-200/80 overflow-hidden flex items-center justify-center p-8 sm:p-10 transition-colors duration-200 ${activeBackdrop.stageClass}`}
                >
                  <MaleoLogo
                    config={effectiveLogoConfig}
                    now={now}
                    className="w-full h-full transition-transform duration-200"
                  />

                  {showKeylines && (
                    <svg
                      viewBox="0 0 1024 1024"
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full p-8 sm:p-10 pointer-events-none"
                    >
                      <rect
                        x="64"
                        y="64"
                        width="896"
                        height="896"
                        rx="196"
                        fill="none"
                        stroke="#0D6EFD"
                        strokeWidth="2.5"
                        strokeDasharray="12 10"
                        opacity="0.7"
                      />
                      <circle
                        cx="512"
                        cy="512"
                        r="340"
                        fill="none"
                        stroke="#22D3EE"
                        strokeWidth="2.5"
                        strokeDasharray="10 10"
                        opacity="0.85"
                      />
                      <line x1="512" y1="0" x2="512" y2="1024" stroke="#0D6EFD" strokeWidth="1.5" opacity="0.35" />
                      <line x1="0" y1="512" x2="1024" y2="512" stroke="#0D6EFD" strokeWidth="1.5" opacity="0.35" />
                    </svg>
                  )}

                  <div
                    className={`absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-mono tabular-nums pointer-events-none ${activeBackdrop.textClass}`}
                  >
                    <span>1024 × 1024 · True Alpha RGBA</span>
                    <span>{clockInfo.label}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Identity Specs & Precision Controls */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
              <span className="whitespace-nowrap">Sulawesi Endemic Mark</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">Android Timestamp Camera</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">Zero Background</span>
            </div>

            <h1 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-[#06142E] leading-[1.15] [text-wrap:balance]">
              Maleo Timestamp App Icon Master
            </h1>

            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              A minimalist geometric symbol uniting the golden-crested Sulawesi Maleo, an integrated optical camera
              lens, and a high-contrast horological dial — engineered with crisp alpha edges from 2048px down to 24dp.
            </p>
          </div>

          {/* Configuration Controls */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-5">
            {/* Variant Selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-900">Symbol Architecture</span>
                <span className="text-xs text-slate-500">{activeVariant.label}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Symbol variant">
                {VARIANTS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => onChangeConfig({ variant: v.id })}
                    aria-pressed={config.variant === v.id}
                    className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      config.variant === v.id
                        ? 'bg-white text-[#06142E] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">{activeVariant.hint}</p>
            </div>

            {/* Clock Hands & Optical Finish */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
              <div>
                <span className="block text-xs font-semibold text-slate-900 mb-2">Timestamp Hands</span>
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Clock hand time">
                  {CLOCK_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onChangeConfig({ clockPreset: preset.id })}
                      aria-pressed={config.clockPreset === preset.id}
                      className={`px-2.5 py-1.5 text-xs font-mono tabular-nums font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        config.clockPreset === preset.id
                          ? 'bg-white text-[#06142E] shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-900 mb-2">Optical Surface</span>
                <div className="grid grid-cols-1 gap-1 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Optical finish">
                  {(
                    [
                      { id: 'studio', label: 'Studio Gloss' },
                      { id: 'flat', label: 'Flat Vector' },
                    ] as { id: LogoFinish; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={config.variant === 'monochrome'}
                      onClick={() => onChangeConfig({ finish: item.id })}
                      aria-pressed={config.finish === item.id}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        config.finish === item.id && config.variant !== 'monochrome'
                          ? 'bg-white text-[#06142E] shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Direct Export Actions */}
            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <button
                type="button"
                onClick={() => onExport(masterPngSpec)}
                disabled={exportingId !== null}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#06142E] hover:bg-[#0B214A] rounded-xl transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                {exportingId === masterPngSpec.id ? 'Rendering Transparent PNG...' : 'Download 1024px Transparent PNG'}
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onExport(svgSpec)}
                  disabled={exportingId !== null}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  Master SVG
                </button>
                <button
                  type="button"
                  onClick={() => onExport(xmlSpec)}
                  disabled={exportingId !== null}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Android XML
                </button>
              </div>

              {lastExportMessage && (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200/80 rounded-lg px-3 py-2"
                >
                  <Check className="w-3.5 h-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                  <span className="truncate">{lastExportMessage}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
