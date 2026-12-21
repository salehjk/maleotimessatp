import { useEffect, useRef } from 'react';
import { Upload, X } from 'lucide-react';
import {
  drawOpticalSimulationFrame,
  renderWatermarkOntoCanvas,
} from '../maleo/canvasRenderer';
import { applyWatermarkTemplate } from '../maleo/timestampEngine';
import {
  DateFormatOption,
  GpsDisplayMode,
  LocationSnapshot,
  WATERMARK_TEMPLATES,
  WatermarkAlignment,
  WatermarkConfig,
  WatermarkPosition,
} from '../maleo/types';

interface WatermarkStudioViewProps {
  config: WatermarkConfig;
  location: LocationSnapshot;
  onChange: (next: WatermarkConfig) => void;
}

const DATE_FORMATS: DateFormatOption[] = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD', 'DD MMM YYYY'];

const POSITIONS: { id: WatermarkPosition; label: string }[] = [
  { id: 'top-left', label: 'Top Left' },
  { id: 'top-center', label: 'Top Center' },
  { id: 'top-right', label: 'Top Right' },
  { id: 'bottom-left', label: 'Bottom Left' },
  { id: 'bottom-center', label: 'Bottom Center' },
  { id: 'bottom-right', label: 'Bottom Right' },
];

const GPS_MODES: { id: GpsDisplayMode; label: string }[] = [
  { id: 'off', label: 'GPS Off' },
  { id: 'coords', label: 'Coordinates' },
  { id: 'address', label: 'Address' },
  { id: 'both', label: 'Address + GPS' },
  { id: 'all', label: 'All Info' },
];

export function WatermarkStudioView({ config, location, onChange }: WatermarkStudioViewProps) {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!config.customLogoDataUrl) {
      logoImgRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      logoImgRef.current = img;
    };
    img.src = config.customLogoDataUrl;
  }, [config.customLogoDataUrl]);

  useEffect(() => {
    const draw = () => {
      const canvas = previewCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      drawOpticalSimulationFrame(ctx, canvas.width, canvas.height, 4200, 1, false);
      renderWatermarkOntoCanvas(
        ctx,
        canvas.width,
        canvas.height,
        Date.now(),
        config,
        location,
        logoImgRef.current
      );
    };
    draw();
    const timer = window.setInterval(draw, 1000);
    return () => window.clearInterval(timer);
  }, [config, location]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({ ...config, customLogoDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-[#AAB4C5]">
            Watermark Studio · 10 Free Unlocked Templates
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#101522] dark:text-white">
            Timestamp & Watermark Editor
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onChange({ ...config, enabled: !config.enabled })}
          aria-pressed={config.enabled}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto ${
            config.enabled
              ? 'bg-[#35C98A] text-[#101522]'
              : 'bg-slate-200 dark:bg-[#1B2333] text-slate-700 dark:text-[#AAB4C5]'
          }`}
        >
          {config.enabled ? 'Watermark Active' : 'Watermark Disabled'}
        </button>
      </div>

      {/* Live Preview + 10 Free Templates Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white dark:bg-[#1B2333] border border-slate-200/90 dark:border-white/10 shadow-sm shadow-slate-900/5 rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#AAB4C5] mb-3">
              <span className="font-semibold text-slate-900 dark:text-white">Real-Time Stamp Preview</span>
              <span className="font-mono capitalize">
                {config.template} · {config.position}
              </span>
            </div>
            <div className="aspect-[16/10] rounded-xl overflow-hidden bg-sky-100 dark:bg-[#090D16]">
              <canvas
                ref={previewCanvasRef}
                width={960}
                height={600}
                data-testid="watermark-preview-canvas"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* All 10 Free Templates */}
          <div className="bg-white dark:bg-[#1B2333] border border-slate-200/90 dark:border-white/10 shadow-sm shadow-slate-900/5 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                10 Watermark Templates (All Free)
              </h2>
              <span className="text-xs text-slate-500 dark:text-[#AAB4C5]">Instant apply · Fully editable</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5" role="group" aria-label="Watermark templates">
              {WATERMARK_TEMPLATES.map((tpl) => {
                const active = config.template === tpl.id;
                const swatchColor = tpl.accentColor === '#FFFFFF' ? '#64748B' : tpl.accentColor;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onChange(applyWatermarkTemplate(config, tpl.id))}
                    aria-pressed={active}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#3987FF]/10 border-[#3987FF] text-[#0F172A] dark:text-white shadow-xs'
                        : 'bg-slate-50 dark:bg-[#101522] border-slate-200/90 dark:border-white/10 text-slate-700 dark:text-[#AAB4C5] hover:border-[#3987FF]/50'
                    }`}
                  >
                    <div
                      className="h-2 w-8 rounded-full mb-2"
                      style={{ backgroundColor: swatchColor }}
                      aria-hidden="true"
                    />
                    <div className="text-xs font-semibold truncate">{tpl.name}</div>
                    <div className="text-[11px] opacity-75 truncate mt-0.5">{tpl.defaultPosition}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Comprehensive Typography, Position, Logo & GPS Controls */}
        <div className="lg:col-span-5 bg-white dark:bg-[#1B2333] border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-5">
          {/* Custom Text */}
          <div>
            <label htmlFor="wm-custom-text" className="block text-xs font-semibold text-slate-900 dark:text-white mb-1.5">
              Custom Watermark Text
            </label>
            <input
              id="wm-custom-text"
              type="text"
              value={config.customText}
              onChange={(e) => onChange({ ...config, customText: e.target.value })}
              placeholder="Project name, inspector, or company label"
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#101522] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-[#3987FF]"
            />
          </div>

          {/* Custom Logo & Maleo Emblem */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-200 dark:border-white/10">
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#3987FF] text-white hover:bg-[#2a76eb] cursor-pointer">
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              Import Custom Logo
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="sr-only" />
            </label>
            {config.customLogoDataUrl && (
              <button
                type="button"
                onClick={() => onChange({ ...config, customLogoDataUrl: null })}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium bg-slate-100 dark:bg-[#101522] text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Remove Logo
              </button>
            )}
            <button
              type="button"
              onClick={() => onChange({ ...config, showMaleoEmblem: !config.showMaleoEmblem })}
              aria-pressed={config.showMaleoEmblem}
              className={`px-3 py-2 rounded-xl text-xs font-medium border cursor-pointer ${
                config.showMaleoEmblem
                  ? 'bg-[#FFB52E]/15 border-[#FFB52E] text-amber-800 dark:text-[#FFB52E]'
                  : 'bg-slate-50 dark:bg-[#101522] border-slate-200 dark:border-white/10 text-slate-600 dark:text-[#AAB4C5]'
              }`}
            >
              Maleo Emblem: {config.showMaleoEmblem ? 'On' : 'Off'}
            </button>
          </div>

          {/* Date & Time Formatting */}
          <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-white/10">
            <span className="block text-xs font-semibold text-slate-900 dark:text-white">Date & Time Format</span>
            <div className="grid grid-cols-2 gap-1.5">
              {DATE_FORMATS.map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => onChange({ ...config, dateFormat: fmt })}
                  aria-pressed={config.dateFormat === fmt}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                    config.dateFormat === fmt
                      ? 'bg-[#3987FF] text-white'
                      : 'bg-slate-100 dark:bg-[#101522] text-slate-700 dark:text-[#AAB4C5]'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onChange({ ...config, timeFormat: config.timeFormat === 'HH:mm:ss' ? 'HH:mm' : 'HH:mm:ss' })}
                className="px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-100 dark:bg-[#101522] text-slate-800 dark:text-white cursor-pointer"
              >
                {config.timeFormat}
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...config, use24Hour: !config.use24Hour })}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-[#101522] text-slate-800 dark:text-white cursor-pointer"
              >
                {config.use24Hour ? '24-Hour' : '12-Hour'}
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...config, showTimezone: !config.showTimezone })}
                aria-pressed={config.showTimezone}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  config.showTimezone
                    ? 'bg-[#3987FF] text-white'
                    : 'bg-slate-100 dark:bg-[#101522] text-slate-700 dark:text-[#AAB4C5]'
                }`}
              >
                Timezone
              </button>
            </div>
          </div>

          {/* Position & Alignment */}
          <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-white/10">
            <span className="block text-xs font-semibold text-slate-900 dark:text-white">Watermark Position</span>
            <div className="grid grid-cols-3 gap-1.5">
              {POSITIONS.map((pos) => (
                <button
                  key={pos.id}
                  type="button"
                  onClick={() => onChange({ ...config, position: pos.id })}
                  aria-pressed={config.position === pos.id}
                  className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    config.position === pos.id
                      ? 'bg-[#FFB52E] text-[#101522] font-semibold'
                      : 'bg-slate-100 dark:bg-[#101522] text-slate-700 dark:text-[#AAB4C5]'
                  }`}
                >
                  {pos.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 pt-1">
              {(['left', 'center', 'right'] as WatermarkAlignment[]).map((al) => (
                <button
                  key={al}
                  type="button"
                  onClick={() => onChange({ ...config, alignment: al })}
                  aria-pressed={config.alignment === al}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                    config.alignment === al
                      ? 'bg-[#3987FF] text-white'
                      : 'bg-slate-100 dark:bg-[#101522] text-slate-700 dark:text-[#AAB4C5]'
                  }`}
                >
                  Align {al}
                </button>
              ))}
            </div>
          </div>

          {/* GPS Display Mode & Editable Location Name */}
          <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-white/10">
            <span className="block text-xs font-semibold text-slate-900 dark:text-white">GPS & Location Info</span>
            <div className="flex flex-wrap gap-1.5">
              {GPS_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onChange({ ...config, gpsMode: m.id })}
                  aria-pressed={config.gpsMode === m.id}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                    config.gpsMode === m.id
                      ? 'bg-[#35C98A] text-[#101522] font-semibold'
                      : 'bg-slate-100 dark:bg-[#101522] text-slate-700 dark:text-[#AAB4C5]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <div className="pt-1">
              <div className="flex items-center justify-between gap-2 mb-1">
                <label htmlFor="wm-custom-location" className="block text-xs font-medium text-slate-700 dark:text-[#AAB4C5]">
                  Custom Location Name (Override Maps)
                </label>
                {config.customLocationName.trim() && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...config, customLocationName: '' })}
                    className="text-[11px] font-medium text-slate-500 hover:text-[#3987FF] cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
              <input
                id="wm-custom-location"
                type="text"
                value={config.customLocationName}
                onChange={(e) => onChange({ ...config, customLocationName: e.target.value })}
                placeholder="Type exact street, site, or village name..."
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#101522] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-[#3987FF]"
              />
            </div>
          </div>

          {/* Typography, Color, Opacity, Style Toggles */}
          <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-white/10">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="wm-size" className="block text-xs text-slate-600 dark:text-[#AAB4C5] mb-1">
                  Text Size: <span className="font-mono tabular-nums">{config.textSize}px</span>
                </label>
                <input
                  id="wm-size"
                  type="range"
                  min={12}
                  max={24}
                  value={config.textSize}
                  onChange={(e) => onChange({ ...config, textSize: Number(e.target.value) })}
                  className="w-full accent-[#3987FF]"
                />
              </div>
              <div>
                <label htmlFor="wm-opacity" className="block text-xs text-slate-600 dark:text-[#AAB4C5] mb-1">
                  Opacity: <span className="font-mono tabular-nums">{Math.round(config.opacity * 100)}%</span>
                </label>
                <input
                  id="wm-opacity"
                  type="range"
                  min={35}
                  max={100}
                  value={Math.round(config.opacity * 100)}
                  onChange={(e) => onChange({ ...config, opacity: Number(e.target.value) / 100 })}
                  className="w-full accent-[#3987FF]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['Sans', 'Mono', 'Serif'] as const).map((font) => (
                <button
                  key={font}
                  type="button"
                  onClick={() => onChange({ ...config, fontFamily: font })}
                  aria-pressed={config.fontFamily === font}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                    config.fontFamily === font
                      ? 'bg-[#3987FF] text-white'
                      : 'bg-slate-100 dark:bg-[#101522] text-slate-700 dark:text-[#AAB4C5]'
                  }`}
                >
                  {font}
                </button>
              ))}
              <button
                type="button"
                onClick={() => onChange({ ...config, backgroundEnabled: !config.backgroundEnabled })}
                aria-pressed={config.backgroundEnabled}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  config.backgroundEnabled
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-[#101522]'
                    : 'bg-slate-100 dark:bg-[#101522] text-slate-600 dark:text-[#AAB4C5]'
                }`}
              >
                Backdrop
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...config, borderEnabled: !config.borderEnabled })}
                aria-pressed={config.borderEnabled}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  config.borderEnabled
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-[#101522]'
                    : 'bg-slate-100 dark:bg-[#101522] text-slate-600 dark:text-[#AAB4C5]'
                }`}
              >
                Border
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...config, shadowEnabled: !config.shadowEnabled })}
                aria-pressed={config.shadowEnabled}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  config.shadowEnabled
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-[#101522]'
                    : 'bg-slate-100 dark:bg-[#101522] text-slate-600 dark:text-[#AAB4C5]'
                }`}
              >
                Shadow
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
