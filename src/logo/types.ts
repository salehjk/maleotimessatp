export type LogoVariant = 'signature' | 'emblem' | 'micro' | 'monochrome';

export type ClockPreset = 'reference' | 'horology' | 'quarter' | 'live';

export type LogoFinish = 'studio' | 'flat';

export type BackdropMode = 'alpha-light' | 'alpha-dark' | 'navy' | 'white' | 'obsidian';

export type AdaptiveMask = 'squircle' | 'circle' | 'rounded' | 'teardrop';

export type AdaptiveBgPreset = 'deep-navy' | 'charcoal' | 'pure-white' | 'electric-cobalt';

export interface LogoConfig {
  variant: LogoVariant;
  clockPreset: ClockPreset;
  finish: LogoFinish;
  monochromeColor?: string;
}

export interface ClockAngles {
  hourDeg: number;
  minuteDeg: number;
  label: string;
}

export interface PaletteToken {
  id: string;
  name: string;
  role: string;
  hex: string;
  secondaryHex?: string;
  usage: string;
}

export interface ExportSpec {
  id: string;
  label: string;
  subtitle: string;
  format: 'png' | 'svg' | 'xml';
  size?: number;
  filename: string;
  category: 'master' | 'android-mipmap' | 'vector';
}

export const MALEO_PALETTE: PaletteToken[] = [
  {
    id: 'deep-navy',
    name: 'Sulawesi Deep Navy',
    role: 'Optical dial cavity & primary depth',
    hex: '#06142E',
    secondaryHex: '#0B214A',
    usage: 'Lens interior, shadow depth, launcher backdrop',
  },
  {
    id: 'electric-cyan',
    name: 'Electric Blue & Cyan',
    role: 'Machined lens ring & specular rim',
    hex: '#0D6EFD',
    secondaryHex: '#22D3EE',
    usage: 'Camera bezel arc, optical coating, corner accents',
  },
  {
    id: 'maleo-crest',
    name: 'Maleo Gold & Amber',
    role: 'Endemic crest & chest contour',
    hex: '#FFB800',
    secondaryHex: '#FF6B00',
    usage: 'Signature Maleo casque, S-curve breast plumage',
  },
  {
    id: 'silver-white',
    name: 'Optical White & Silver',
    role: 'Timestamp hands, indices & beak',
    hex: '#FFFFFF',
    secondaryHex: '#CBD5E1',
    usage: 'Clock hands, cardinal ticks, sculpted beak highlight',
  },
  {
    id: 'rich-charcoal',
    name: 'Volcanic Charcoal',
    role: 'Maleo head, nape & folded wing',
    hex: '#121826',
    secondaryHex: '#273449',
    usage: 'Bird silhouette, aerodynamic wing geometry',
  },
];

export const EXPORT_SPECS: ExportSpec[] = [
  {
    id: 'png-2048',
    label: '2048 × 2048 px',
    subtitle: 'Master Print & Branding PNG (RGBA)',
    format: 'png',
    size: 2048,
    filename: 'maleo-icon-2048-transparent.png',
    category: 'master',
  },
  {
    id: 'png-1024',
    label: '1024 × 1024 px',
    subtitle: 'High-Resolution Transparent PNG (RGBA)',
    format: 'png',
    size: 1024,
    filename: 'maleo-icon-1024-transparent.png',
    category: 'master',
  },
  {
    id: 'png-512',
    label: '512 × 512 px',
    subtitle: 'Google Play Store High-Res Icon (RGBA)',
    format: 'png',
    size: 512,
    filename: 'maleo-playstore-512-transparent.png',
    category: 'master',
  },
  {
    id: 'png-432',
    label: '432 × 432 px',
    subtitle: 'Adaptive Foreground Layer (108dp @ xxxhdpi)',
    format: 'png',
    size: 432,
    filename: 'ic_launcher_foreground_432.png',
    category: 'android-mipmap',
  },
  {
    id: 'png-192',
    label: '192 × 192 px',
    subtitle: 'mipmap-xxxhdpi Launcher Icon',
    format: 'png',
    size: 192,
    filename: 'ic_launcher_xxxhdpi_192.png',
    category: 'android-mipmap',
  },
  {
    id: 'png-144',
    label: '144 × 144 px',
    subtitle: 'mipmap-xxhdpi Launcher Icon',
    format: 'png',
    size: 144,
    filename: 'ic_launcher_xxhdpi_144.png',
    category: 'android-mipmap',
  },
  {
    id: 'png-96',
    label: '96 × 96 px',
    subtitle: 'mipmap-xhdpi Launcher Icon',
    format: 'png',
    size: 96,
    filename: 'ic_launcher_xhdpi_96.png',
    category: 'android-mipmap',
  },
  {
    id: 'png-72',
    label: '72 × 72 px',
    subtitle: 'mipmap-hdpi Launcher Icon',
    format: 'png',
    size: 72,
    filename: 'ic_launcher_hdpi_72.png',
    category: 'android-mipmap',
  },
  {
    id: 'png-48',
    label: '48 × 48 px',
    subtitle: 'mipmap-mdpi Launcher Icon',
    format: 'png',
    size: 48,
    filename: 'ic_launcher_mdpi_48.png',
    category: 'android-mipmap',
  },
  {
    id: 'svg-master',
    label: 'Master SVG',
    subtitle: '1:1 Transparent Vector (No Background, No Text)',
    format: 'svg',
    filename: 'maleo-icon-master.svg',
    category: 'vector',
  },
  {
    id: 'android-xml',
    label: 'Android Vector XML',
    subtitle: 'res/drawable/ic_launcher_foreground.xml',
    format: 'xml',
    filename: 'ic_launcher_foreground.xml',
    category: 'vector',
  },
];
