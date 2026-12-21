import { useEffect, useState } from 'react';
import { CameraView } from './components/CameraView';
import { GalleryView } from './components/GalleryView';
import { SettingsView } from './components/SettingsView';
import { WatermarkStudioView } from './components/WatermarkStudioView';
import {
  CameraSettings,
  CapturedMediaItem,
  DEFAULT_CAMERA_SETTINGS,
  DEFAULT_WATERMARK_CONFIG,
  LocationSnapshot,
  WatermarkConfig,
} from './maleo/types';

type ActiveTab = 'camera' | 'watermark' | 'gallery' | 'settings';

const WM_STORAGE_KEY = 'maleo_watermark_config_v1';
const SETTINGS_STORAGE_KEY = 'maleo_camera_settings_v2';

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('camera');
  const [watermark, setWatermark] = useState<WatermarkConfig>(() =>
    loadStored(WM_STORAGE_KEY, DEFAULT_WATERMARK_CONFIG)
  );
  const [settings, setSettings] = useState<CameraSettings>(() =>
    loadStored(SETTINGS_STORAGE_KEY, DEFAULT_CAMERA_SETTINGS)
  );
  const [gallery, setGallery] = useState<CapturedMediaItem[]>([]);
  const [captureSignal, setCaptureSignal] = useState<number>(0);
  const [location, setLocation] = useState<LocationSnapshot>({
    latitude: null,
    longitude: null,
    altitudeMeters: null,
    accuracyMeters: null,
    compassDeg: null,
    addressLabel: null,
    status: 'off',
  });

  // Persist watermark & settings locally
  useEffect(() => {
    try {
      window.localStorage.setItem(WM_STORAGE_KEY, JSON.stringify(watermark));
    } catch {
      // Ignore storage quota errors
    }
  }, [watermark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true;
    const isDark = settings.themeMode === 'dark' || (settings.themeMode === 'system' && prefersDark);
    document.documentElement.classList.toggle('dark', isDark);
  }, [settings.themeMode]);

  const handleRequestLocation = () => {
    if (!navigator.geolocation) {
      setLocation((prev) => ({ ...prev, status: 'unavailable' }));
      return;
    }
    setLocation((prev) => ({ ...prev, status: 'acquiring' }));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          altitudeMeters: pos.coords.altitude,
          accuracyMeters: pos.coords.accuracy,
          compassDeg: pos.coords.heading,
          addressLabel: null,
          status: 'available',
        });
      },
      (err) => {
        setLocation({
          latitude: null,
          longitude: null,
          altitudeMeters: null,
          accuracyMeters: null,
          compassDeg: null,
          addressLabel: null,
          status: err.code === 1 ? 'denied' : 'unavailable',
        });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleDisableLocation = () => {
    setLocation({
      latitude: null,
      longitude: null,
      altitudeMeters: null,
      accuracyMeters: null,
      compassDeg: null,
      addressLabel: null,
      status: 'off',
    });
  };

  const handleTopBarCapture = () => {
    if (activeTab !== 'camera') {
      setActiveTab('camera');
      return;
    }
    setCaptureSignal((n) => n + 1);
  };

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'camera', label: 'Camera' },
    { id: 'watermark', label: 'Watermark' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'settings', label: 'Settings' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAFF] dark:bg-[#101522] text-[#0F172A] dark:text-white transition-colors">
      {/* Clean 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#101522]/95 backdrop-blur-md border-b border-slate-200/90 dark:border-white/10 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-3 sm:gap-8">
          <a
            href="#camera"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('camera');
            }}
            className="font-display text-base sm:text-lg font-bold tracking-tight text-[#101522] dark:text-white whitespace-nowrap shrink-0"
          >
            MALEO<span className="hidden sm:inline"> Timestamp</span>
          </a>

          <nav className="flex items-center gap-3 sm:gap-7 text-xs sm:text-sm font-medium" aria-label="Primary">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#3987FF] text-[#101522] dark:text-white font-semibold'
                      : 'border-transparent text-slate-600 dark:text-[#AAB4C5] hover:text-[#101522] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleTopBarCapture}
            className="hidden sm:inline-flex px-4 py-2 text-xs font-semibold text-white bg-[#3987FF] hover:bg-[#2a76eb] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {activeTab === 'camera' ? 'Capture Photo' : 'Open Camera'}
          </button>
        </div>
      </header>

      <main className="flex-1">
        {activeTab === 'camera' && (
          <CameraView
            watermark={watermark}
            settings={settings}
            location={location}
            latestMedia={gallery[0] ?? null}
            galleryCount={gallery.length}
            captureSignal={captureSignal}
            onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
            onUpdateWatermark={(patch) => setWatermark((prev) => ({ ...prev, ...patch }))}
            onRequestLocation={handleRequestLocation}
            onDisableLocation={handleDisableLocation}
            onMediaCaptured={(item) => setGallery((prev) => [item, ...prev])}
            onOpenWatermark={() => setActiveTab('watermark')}
            onOpenGallery={() => setActiveTab('gallery')}
          />
        )}

        {activeTab === 'watermark' && (
          <WatermarkStudioView config={watermark} location={location} onChange={setWatermark} />
        )}

        {activeTab === 'gallery' && (
          <GalleryView
            items={gallery}
            watermark={watermark}
            location={location}
            filePrefix={settings.filePrefix}
            onUpdateNote={(id, note) =>
              setGallery((prev) => prev.map((m) => (m.id === id ? { ...m, quickNote: note } : m)))
            }
            onUpdateLocationLabel={(id, addressLabel) =>
              setGallery((prev) =>
                prev.map((m) => (m.id === id ? { ...m, addressLabel: addressLabel.trim() || null } : m))
              )
            }
            onDelete={(id) => setGallery((prev) => prev.filter((m) => m.id !== id))}
            onBatchAdd={(newItems) => setGallery((prev) => [...newItems, ...prev])}
            onOpenCamera={() => setActiveTab('camera')}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
          />
        )}
      </main>

      <footer className="bg-white/80 dark:bg-transparent border-t border-slate-200/80 dark:border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#AAB4C5]">
          <span>MALEO Timestamp · Capture the Moment. Keep the Proof.</span>
          <span>100% Free · Offline-First · com.maleo.timestamp</span>
        </div>
      </footer>
    </div>
  );
}
