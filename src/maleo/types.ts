export type DateFormatOption = 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD' | 'DD MMM YYYY';
export type TimeFormatOption = 'HH:mm:ss' | 'HH:mm';
export type WatermarkPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';
export type WatermarkAlignment = 'left' | 'center' | 'right';
export type GpsDisplayMode = 'off' | 'coords' | 'address' | 'both' | 'all';
export type FlashMode = 'auto' | 'on' | 'off';
export type CaptureMode = 'photo' | 'video';
export type ThemeMode = 'dark' | 'light' | 'system';

export type WatermarkTemplateId =
  | 'classic'
  | 'modern'
  | 'gps-pro'
  | 'travel'
  | 'document'
  | 'minimal'
  | 'map-stamp'
  | 'corporate'
  | 'professional'
  | 'custom';

export interface WatermarkTemplateSpec {
  id: WatermarkTemplateId;
  name: string;
  description: string;
  defaultPosition: WatermarkPosition;
  accentColor: string;
  backgroundColor: string;
  backgroundEnabled: boolean;
  borderEnabled: boolean;
  showMapStamp: boolean;
  fontFamily: 'Sans' | 'Mono' | 'Serif';
}

export interface LocationSnapshot {
  latitude: number | null;
  longitude: number | null;
  altitudeMeters: number | null;
  accuracyMeters: number | null;
  compassDeg: number | null;
  addressLabel: string | null;
  status: 'off' | 'acquiring' | 'available' | 'denied' | 'unavailable';
}

export interface WatermarkConfig {
  enabled: boolean;
  template: WatermarkTemplateId;
  dateFormat: DateFormatOption;
  timeFormat: TimeFormatOption;
  use24Hour: boolean;
  showTimezone: boolean;
  showDate: boolean;
  showTime: boolean;
  gpsMode: GpsDisplayMode;
  showAltitude: boolean;
  showCompass: boolean;
  showMapStamp: boolean;
  customLocationName: string;
  customText: string;
  customLogoDataUrl: string | null;
  showMaleoEmblem: boolean;
  fontFamily: 'Sans' | 'Mono' | 'Serif';
  textSize: number;
  textColor: string;
  opacity: number;
  backgroundEnabled: boolean;
  backgroundColor: string;
  borderEnabled: boolean;
  shadowEnabled: boolean;
  position: WatermarkPosition;
  alignment: WatermarkAlignment;
  padding: number;
  lineSpacing: number;
}

export interface CameraSettings {
  flash: FlashMode;
  timerSeconds: 0 | 3 | 5 | 10;
  showGrid: boolean;
  jpegQuality: number;
  resolution: '1280x720' | '1920x1080' | '2560x1440';
  videoQuality: '720p' | '1080p';
  recordAudio: boolean;
  facingMode: 'environment' | 'user';
  filePrefix: string;
  themeMode: ThemeMode;
}

export interface CapturedMediaItem {
  id: string;
  filename: string;
  isVideo: boolean;
  mediaUrl: string;
  originalUrl?: string;
  shutterEpochMs: number;
  formattedTimestamp: string;
  width: number;
  height: number;
  sizeBytes: number;
  latitude: number | null;
  longitude: number | null;
  addressLabel: string | null;
  quickNote: string;
  templateUsed: WatermarkTemplateId;
}

export const WATERMARK_TEMPLATES: WatermarkTemplateSpec[] = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'Amber-accented field timestamp',
    defaultPosition: 'bottom-left',
    accentColor: '#FFB52E',
    backgroundColor: 'rgba(16, 21, 34, 0.72)',
    backgroundEnabled: true,
    borderEnabled: false,
    showMapStamp: false,
    fontFamily: 'Sans',
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Clean translucent slate with electric blue rim',
    defaultPosition: 'bottom-left',
    accentColor: '#3987FF',
    backgroundColor: 'rgba(16, 21, 34, 0.80)',
    backgroundEnabled: true,
    borderEnabled: true,
    showMapStamp: false,
    fontFamily: 'Sans',
  },
  {
    id: 'gps-pro',
    name: 'GPS Pro',
    description: 'Survey-grade coordinates, altitude & heading',
    defaultPosition: 'bottom-left',
    accentColor: '#35C98A',
    backgroundColor: 'rgba(11, 18, 32, 0.86)',
    backgroundEnabled: true,
    borderEnabled: true,
    showMapStamp: false,
    fontFamily: 'Mono',
  },
  {
    id: 'travel',
    name: 'Travel',
    description: 'Editorial centered date & place stamp',
    defaultPosition: 'bottom-center',
    accentColor: '#FFB52E',
    backgroundColor: 'rgba(16, 21, 34, 0.56)',
    backgroundEnabled: true,
    borderEnabled: false,
    showMapStamp: false,
    fontFamily: 'Serif',
  },
  {
    id: 'document',
    name: 'Document',
    description: 'High-contrast formal inspection record',
    defaultPosition: 'bottom-right',
    accentColor: '#FFFFFF',
    backgroundColor: 'rgba(10, 15, 28, 0.90)',
    backgroundEnabled: true,
    borderEnabled: true,
    showMapStamp: false,
    fontFamily: 'Mono',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Pure shadow typography without backdrop box',
    defaultPosition: 'bottom-right',
    accentColor: '#FFFFFF',
    backgroundColor: 'rgba(0, 0, 0, 0)',
    backgroundEnabled: false,
    borderEnabled: false,
    showMapStamp: false,
    fontFamily: 'Sans',
  },
  {
    id: 'map-stamp',
    name: 'Map Stamp',
    description: 'Includes offline vector coordinate locator card',
    defaultPosition: 'bottom-left',
    accentColor: '#3987FF',
    backgroundColor: 'rgba(16, 21, 34, 0.86)',
    backgroundEnabled: true,
    borderEnabled: true,
    showMapStamp: true,
    fontFamily: 'Sans',
  },
  {
    id: 'corporate',
    name: 'Corporate',
    description: 'Top-left project header with logo mark slot',
    defaultPosition: 'top-left',
    accentColor: '#3987FF',
    backgroundColor: 'rgba(27, 35, 51, 0.88)',
    backgroundEnabled: true,
    borderEnabled: true,
    showMapStamp: false,
    fontFamily: 'Sans',
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'Balanced engineering & property audit badge',
    defaultPosition: 'bottom-left',
    accentColor: '#FFB52E',
    backgroundColor: 'rgba(16, 21, 34, 0.85)',
    backgroundEnabled: true,
    borderEnabled: true,
    showMapStamp: false,
    fontFamily: 'Sans',
  },
  {
    id: 'custom',
    name: 'Custom',
    description: 'Full manual control over layout and styling',
    defaultPosition: 'bottom-left',
    accentColor: '#3987FF',
    backgroundColor: 'rgba(16, 21, 34, 0.76)',
    backgroundEnabled: true,
    borderEnabled: false,
    showMapStamp: false,
    fontFamily: 'Sans',
  },
];

export const DEFAULT_WATERMARK_CONFIG: WatermarkConfig = {
  enabled: true,
  template: 'classic',
  dateFormat: 'DD/MM/YYYY',
  timeFormat: 'HH:mm:ss',
  use24Hour: true,
  showTimezone: false,
  showDate: true,
  showTime: true,
  gpsMode: 'both',
  showAltitude: true,
  showCompass: true,
  showMapStamp: false,
  customLocationName: '',
  customText: '',
  customLogoDataUrl: null,
  showMaleoEmblem: true,
  fontFamily: 'Sans',
  textSize: 16,
  textColor: '#FFFFFF',
  opacity: 0.95,
  backgroundEnabled: true,
  backgroundColor: 'rgba(16, 21, 34, 0.72)',
  borderEnabled: false,
  shadowEnabled: true,
  position: 'bottom-left',
  alignment: 'left',
  padding: 14,
  lineSpacing: 5,
};

export const DEFAULT_CAMERA_SETTINGS: CameraSettings = {
  flash: 'auto',
  timerSeconds: 0,
  showGrid: true,
  jpegQuality: 92,
  resolution: '1920x1080',
  videoQuality: '1080p',
  recordAudio: true,
  facingMode: 'environment',
  filePrefix: 'MALEO',
  themeMode: 'light',
};
