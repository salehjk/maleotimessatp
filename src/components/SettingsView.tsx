import { useState } from 'react';
import { Check, Code2, Download, ShieldCheck } from 'lucide-react';
import { exportLogoAsset } from '../logo/exportUtils';
import { EXPORT_SPECS, ExportSpec } from '../logo/types';
import { CameraSettings, ThemeMode } from '../maleo/types';
import { MaleoLogo } from './MaleoLogo';

interface SettingsViewProps {
  settings: CameraSettings;
  onUpdateSettings: (patch: Partial<CameraSettings>) => void;
}

export function SettingsView({ settings, onUpdateSettings }: SettingsViewProps) {
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const handleIconDownload = async (specId: string) => {
    const spec: ExportSpec | undefined = EXPORT_SPECS.find((s) => s.id === specId);
    if (!spec) return;
    const res = await exportLogoAsset(spec, {
      variant: 'signature',
      clockPreset: 'reference',
      finish: 'studio',
    });
    setExportStatus(`Exported ${res.filename} (${res.dimensions})`);
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      <div>
        <div className="text-xs font-medium text-slate-500 dark:text-[#AAB4C5]">
          MALEO Timestamp · com.maleo.timestamp · v1.0.0
        </div>
        <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#101522] dark:text-white">
          Settings, Privacy & Android Project Assets
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Camera, Storage & Appearance (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white dark:bg-[#1B2333] border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-5">
            <h2 className="text-sm font-semibold text-[#101522] dark:text-white">Camera & Storage</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="set-resolution" className="block text-xs font-medium text-slate-600 dark:text-[#AAB4C5] mb-1.5">
                  Photo Resolution
                </label>
                <select
                  id="set-resolution"
                  value={settings.resolution}
                  onChange={(e) => onUpdateSettings({ resolution: e.target.value as CameraSettings['resolution'] })}
                  className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#101522] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"
                >
                  <option value="1280x720">1280 × 720 (HD)</option>
                  <option value="1920x1080">1920 × 1080 (Full HD)</option>
                  <option value="2560x1440">2560 × 1440 (QHD)</option>
                </select>
              </div>

              <div>
                <label htmlFor="set-prefix" className="block text-xs font-medium text-slate-600 dark:text-[#AAB4C5] mb-1.5">
                  File Naming Prefix
                </label>
                <input
                  id="set-prefix"
                  type="text"
                  value={settings.filePrefix}
                  onChange={(e) => onUpdateSettings({ filePrefix: e.target.value })}
                  className="w-full px-3 py-2 text-sm font-mono rounded-xl bg-slate-50 dark:bg-[#101522] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="set-jpeg" className="block text-xs font-medium text-slate-600 dark:text-[#AAB4C5] mb-1">
                JPEG Compression Quality: <span className="font-mono tabular-nums">{settings.jpegQuality}%</span>
              </label>
              <input
                id="set-jpeg"
                type="range"
                min={70}
                max={100}
                value={settings.jpegQuality}
                onChange={(e) => onUpdateSettings({ jpegQuality: Number(e.target.value) })}
                className="w-full accent-[#3987FF]"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-3 border-t border-slate-200 dark:border-white/10">
              <button
                type="button"
                onClick={() => onUpdateSettings({ showGrid: !settings.showGrid })}
                aria-pressed={settings.showGrid}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  settings.showGrid
                    ? 'bg-[#3987FF] text-white'
                    : 'bg-slate-100 dark:bg-[#101522] text-slate-700 dark:text-[#AAB4C5]'
                }`}
              >
                3×3 Grid: {settings.showGrid ? 'On' : 'Off'}
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ recordAudio: !settings.recordAudio })}
                aria-pressed={settings.recordAudio}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  settings.recordAudio
                    ? 'bg-[#3987FF] text-white'
                    : 'bg-slate-100 dark:bg-[#101522] text-slate-700 dark:text-[#AAB4C5]'
                }`}
              >
                Video Audio: {settings.recordAudio ? 'Enabled' : 'Muted'}
              </button>
            </div>
          </div>

          {/* Appearance Theme Switcher */}
          <div className="bg-white dark:bg-[#1B2333] border border-slate-200/90 dark:border-white/10 shadow-sm shadow-slate-900/5 rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#101522] dark:text-white">Appearance</h2>
            <div className="flex items-center gap-2" role="group" aria-label="Theme mode">
              {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onUpdateSettings({ themeMode: mode })}
                  aria-pressed={settings.themeMode === mode}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    settings.themeMode === mode
                      ? 'bg-[#3987FF] text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-[#101522] text-slate-700 dark:text-[#AAB4C5]'
                  }`}
                >
                  {mode} Theme
                </button>
              ))}
            </div>
          </div>

          {/* Privacy & Timestamp Honesty Policy */}
          <div className="bg-white dark:bg-[#1B2333] border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#101522] dark:text-white">
              <ShieldCheck className="w-4 h-4 text-[#35C98A]" aria-hidden="true" />
              Privacy & Transparency Notice
            </div>
            <p className="text-xs text-slate-600 dark:text-[#AAB4C5] leading-relaxed">
              MALEO Timestamp is 100% free with zero subscriptions, zero ads, and no login requirement. All photos,
              videos, and optional GPS coordinates stay locally on your device and are never uploaded automatically.
            </p>
            <p className="text-xs text-slate-600 dark:text-[#AAB4C5] leading-relaxed">
              <strong className="text-slate-900 dark:text-white">Device-Clock Disclaimer:</strong> Embedded timestamps
              use the device system clock for practical field documentation and do not constitute tamper-proof forensic
              or legally certified time proof.
            </p>
          </div>
        </div>

        {/* Right 5 Cols: Native Android Studio Project & Maleo Icon Exporter */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white dark:bg-[#1B2333] border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl alpha-checkerboard border border-slate-200 dark:border-white/15 p-2 shrink-0">
                <MaleoLogo
                  config={{ variant: 'signature', clockPreset: 'reference', finish: 'studio' }}
                  className="w-full h-full"
                />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#101522] dark:text-white">MALEO Master Brand Mark</h2>
                <p className="text-xs text-slate-500 dark:text-[#AAB4C5] mt-0.5">
                  True Alpha 1:1 Sulawesi Maleo + Camera Lens + Clock (No Text)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleIconDownload('png-1024')}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-[#3987FF] hover:bg-[#2a76eb] text-white shadow-xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                PNG
              </button>
              <button
                type="button"
                onClick={() => handleIconDownload('svg-master')}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-[#101522] text-slate-800 dark:text-white cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                SVG
              </button>
              <button
                type="button"
                onClick={() => handleIconDownload('android-xml')}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-[#101522] text-slate-800 dark:text-white cursor-pointer"
              >
                <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                XML
              </button>
            </div>

            {exportStatus && (
              <div role="status" className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-[#35C98A]">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{exportStatus}</span>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-[#1B2333] border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#101522] dark:text-white">
              Android Studio Project (`MaleoTimestamp`)
            </h2>
            <p className="text-xs text-slate-600 dark:text-[#AAB4C5] leading-relaxed">
              Full native Kotlin + Jetpack Compose + CameraX + Media3 Transformer + Hilt + Room + DataStore source files
              are included in this workspace under <code className="font-mono">app/</code> and root Gradle scripts.
            </p>
            <div className="text-xs font-mono bg-slate-50 dark:bg-[#101522] border border-slate-200 dark:border-white/10 rounded-xl p-3 space-y-1 text-slate-700 dark:text-slate-300">
              <div>Package: com.maleo.timestamp</div>
              <div>Min SDK: 26 (Android 8.0) · Target SDK: 35</div>
              <div>Build APK: ./gradlew assembleDebug</div>
              <div>Build AAB: ./gradlew bundleRelease</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
