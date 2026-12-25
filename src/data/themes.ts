import type { AtmosphereId, SurfaceStyle, ThemeConfig } from '../types';

export interface AtmospherePalette {
  id: AtmosphereId;
  name: string;
  shortLabel: string;
  description: string;
  isDark: boolean;
  canvasBg: string;
  canvasGradient: string;
  surfaceRgb: string; // e.g. "255, 251, 245"
  surfaceElevatedRgb: string;
  surfaceSubtleRgb: string;
  userBubbleRgb: string;
  stepTintRgb: string;
  stageFloorRgb: string;
  borderColor: string;
  borderStrong: string;
  ruleLine: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  svgInk: string;
  defaultAccent: string;
  secondaryAccent: string;
  swatchPreview: [string, string, string];
}

export const ATMOSPHERE_PALETTES: Record<AtmosphereId, AtmospherePalette> = {
  warm: {
    id: 'warm',
    name: 'อบอุ่น',
    shortLabel: 'แสงแดดอุ่นยามเย็น',
    description: 'โทนครีมแอมเบอร์นุ่มนวล แสงแดดส่องเฉียงและละอองแสงอุ่นสบายตา',
    isDark: false,
    canvasBg: '#F1E8DB',
    canvasGradient: 'linear-gradient(145deg, #F6EFE3 0%, #EFE4D4 52%, #E8D9C5 100%)',
    surfaceRgb: '255, 252, 247',
    surfaceElevatedRgb: '252, 247, 239',
    surfaceSubtleRgb: '245, 236, 223',
    userBubbleRgb: '245, 226, 214',
    stepTintRgb: '226, 236, 223',
    stageFloorRgb: '242, 230, 212',
    borderColor: 'rgba(138, 111, 86, 0.22)',
    borderStrong: 'rgba(138, 111, 86, 0.38)',
    ruleLine: 'rgba(176, 152, 126, 0.26)',
    inkPrimary: '#261F1B',
    inkSecondary: '#584B41',
    inkMuted: '#7E6E61',
    svgInk: '#4A3D34',
    defaultAccent: '#B56345',
    secondaryAccent: '#5C7A63',
    swatchPreview: ['#F6EFE3', '#E8C5A8', '#B56345'],
  },
  minimal: {
    id: 'minimal',
    name: 'มินิมอล',
    shortLabel: 'แกลเลอรีหินอ่อนสงบ',
    description: 'โทนหินอ่อนและเทาอุ่นเรียบหรู เส้นขอบบางเฉียบ สะอาดตาน่าเชื่อถือ',
    isDark: false,
    canvasBg: '#F2F1EE',
    canvasGradient: 'linear-gradient(150deg, #F7F6F3 0%, #EFEEEA 55%, #E7E5DF 100%)',
    surfaceRgb: '255, 255, 254',
    surfaceElevatedRgb: '250, 250, 248',
    surfaceSubtleRgb: '242, 241, 237',
    userBubbleRgb: '235, 237, 235',
    stepTintRgb: '232, 239, 235',
    stageFloorRgb: '236, 235, 230',
    borderColor: 'rgba(42, 42, 39, 0.14)',
    borderStrong: 'rgba(42, 42, 39, 0.28)',
    ruleLine: 'rgba(110, 108, 102, 0.18)',
    inkPrimary: '#1A1A19',
    inkSecondary: '#51504C',
    inkMuted: '#76746E',
    svgInk: '#2F2E2B',
    defaultAccent: '#455A52',
    secondaryAccent: '#6B675E',
    swatchPreview: ['#F7F6F3', '#DCDAD3', '#455A52'],
  },
  starry: {
    id: 'starry',
    name: 'ดวงดาว',
    shortLabel: 'ท้องฟ้าครามและแสงจันทร์',
    description: 'ฟ้ายามค่ำคืนสีน้ำเงินครามลึก ดาวระยิบระยับ ดาวตกแผ่วๆ และแสงจันทร์นวล',
    isDark: true,
    canvasBg: '#0C1222',
    canvasGradient: 'linear-gradient(160deg, #0D1426 0%, #111A30 50%, #090E1B 100%)',
    surfaceRgb: '23, 32, 54',
    surfaceElevatedRgb: '29, 40, 66',
    surfaceSubtleRgb: '18, 25, 44',
    userBubbleRgb: '42, 54, 86',
    stepTintRgb: '27, 46, 61',
    stageFloorRgb: '22, 32, 58',
    borderColor: 'rgba(190, 210, 250, 0.18)',
    borderStrong: 'rgba(190, 210, 250, 0.34)',
    ruleLine: 'rgba(165, 186, 232, 0.14)',
    inkPrimary: '#F0F3FA',
    inkSecondary: '#C2CCE0',
    inkMuted: '#92A0BD',
    svgInk: '#EDF1FA',
    defaultAccent: '#8EA6EA',
    secondaryAccent: '#C9B387',
    swatchPreview: ['#0D1426', '#28385E', '#8EA6EA'],
  },
  sea: {
    id: 'sea',
    name: 'ทะเล',
    shortLabel: 'เทอร์ควอยซ์ใสและหาดทรายอุ่น',
    description: 'ฟ้าเทอร์ควอยซ์โปร่งสบาย หาดทรายอ่อน และแสงสะท้อนผิวน้ำระยิบระยับ',
    isDark: false,
    canvasBg: '#E6F1F2',
    canvasGradient: 'linear-gradient(150deg, #EEF6F7 0%, #E1EFF1 52%, #EAE6DC 100%)',
    surfaceRgb: '252, 255, 255',
    surfaceElevatedRgb: '244, 250, 251',
    surfaceSubtleRgb: '231, 243, 245',
    userBubbleRgb: '217, 238, 241',
    stepTintRgb: '224, 241, 235',
    stageFloorRgb: '227, 240, 241',
    borderColor: 'rgba(34, 102, 114, 0.18)',
    borderStrong: 'rgba(34, 102, 114, 0.34)',
    ruleLine: 'rgba(54, 120, 132, 0.18)',
    inkPrimary: '#162A30',
    inkSecondary: '#415E66',
    inkMuted: '#638088',
    svgInk: '#25424A',
    defaultAccent: '#1E7A87',
    secondaryAccent: '#C28F66',
    swatchPreview: ['#EEF6F7', '#BCE0E4', '#1E7A87'],
  },
  ocean: {
    id: 'ocean',
    name: 'มหาสมุทร',
    shortLabel: 'ใต้ทะเลลึกและลำแสงใต้น้ำ',
    description: 'สีน้ำเงินแซฟไฟร์และเขียวมรกตเข้ม ลำแสงส่องทะลุผิวน้ำและละอองเรืองรอง',
    isDark: true,
    canvasBg: '#061822',
    canvasGradient: 'linear-gradient(165deg, #092534 0%, #071B26 48%, #041118 100%)',
    surfaceRgb: '14, 42, 56',
    surfaceElevatedRgb: '19, 53, 70',
    surfaceSubtleRgb: '10, 32, 44',
    userBubbleRgb: '22, 66, 82',
    stepTintRgb: '16, 61, 64',
    stageFloorRgb: '13, 44, 58',
    borderColor: 'rgba(130, 218, 228, 0.2)',
    borderStrong: 'rgba(130, 218, 228, 0.36)',
    ruleLine: 'rgba(122, 206, 216, 0.15)',
    inkPrimary: '#EAF6F8',
    inkSecondary: '#B2D3DA',
    inkMuted: '#7FAAB4',
    svgInk: '#E6F5F7',
    defaultAccent: '#4BB4C4',
    secondaryAccent: '#58B69A',
    swatchPreview: ['#092534', '#164E63', '#4BB4C4'],
  },
  nature: {
    id: 'nature',
    name: 'ธรรมชาติ',
    shortLabel: 'ป่าสนและแสงแดดลอดใบไม้',
    description: 'โทนเขียวเซจและมอสส์ลุ่มลึก แสงแดดลอดเงาใบไม้ไหวเบาๆ ชวนผ่อนคลาย',
    isDark: false,
    canvasBg: '#E6ECE4',
    canvasGradient: 'linear-gradient(150deg, #EFF3EC 0%, #E4ECE0 52%, #DCE6D8 100%)',
    surfaceRgb: '252, 254, 250',
    surfaceElevatedRgb: '245, 249, 243',
    surfaceSubtleRgb: '233, 240, 230',
    userBubbleRgb: '222, 235, 218',
    stepTintRgb: '228, 238, 222',
    stageFloorRgb: '226, 236, 221',
    borderColor: 'rgba(63, 98, 72, 0.2)',
    borderStrong: 'rgba(63, 98, 72, 0.36)',
    ruleLine: 'rgba(79, 114, 88, 0.18)',
    inkPrimary: '#1B271F',
    inkSecondary: '#465B4D',
    inkMuted: '#687E6E',
    svgInk: '#2D4133',
    defaultAccent: '#3D6E52',
    secondaryAccent: '#9A7852',
    swatchPreview: ['#EFF3EC', '#C3D7BF', '#3D6E52'],
  },
};

export const ATMOSPHERE_LIST: AtmospherePalette[] = [
  ATMOSPHERE_PALETTES.warm,
  ATMOSPHERE_PALETTES.minimal,
  ATMOSPHERE_PALETTES.starry,
  ATMOSPHERE_PALETTES.sea,
  ATMOSPHERE_PALETTES.ocean,
  ATMOSPHERE_PALETTES.nature,
];

export const SURFACE_OPTIONS: Array<{
  id: SurfaceStyle;
  name: string;
  subtitle: string;
}> = [
  {
    id: 'glass',
    name: 'Liquid Glass',
    subtitle: 'กระจกโปร่งแสงเล่นแสงเงาและขอบสะท้อนวาว',
  },
  {
    id: 'paper',
    name: 'กระดาษอบอุ่น',
    subtitle: 'พื้นผิวกระดาษทำมือละมุนพร้อมเส้นบรรทัดจางๆ',
  },
  {
    id: 'minimal',
    name: 'เรียบหรูมินิมอล',
    subtitle: 'พื้นผิวสะอาดตา เส้นขอบบางเฉียบสไตล์แกลเลอรี',
  },
];

export const CURATED_ACCENT_SWATCHES: Array<{ name: string; hex: string }> = [
  { name: 'ดินเผาอุ่น', hex: '#B56345' },
  { name: 'เขียวมอสส์', hex: '#3D6E52' },
  { name: 'เทอร์ควอยซ์ทะเล', hex: '#1E7A87' },
  { name: 'ครามดวงดาว', hex: '#6378C8' },
  { name: 'หินชนวนหรู', hex: '#455A52' },
  { name: 'กุหลาบหม่น', hex: '#A55B68' },
  { name: 'อำพันทอง', hex: '#B68438' },
  { name: 'พลัมลุ่มลึก', hex: '#76578A' },
];

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  atmosphere: 'warm',
  surface: 'glass',
  customAccent: null,
  glassBlur: 18,
  glassOpacity: 0.72,
  lightIntensity: 72,
  fontSize: 'normal',
};

export const THEME_CONFIG_STORAGE_KEY = 'baan-phak-jai-theme-studio-v2';

export function loadSavedThemeConfig(): ThemeConfig {
  if (typeof window === 'undefined') return DEFAULT_THEME_CONFIG;
  try {
    const raw = window.localStorage.getItem(THEME_CONFIG_STORAGE_KEY);
    if (!raw) {
      const hour = new Date().getHours();
      if (hour >= 20 || hour < 5) {
        return { ...DEFAULT_THEME_CONFIG, atmosphere: 'starry' };
      }
      return DEFAULT_THEME_CONFIG;
    }
    const parsed = JSON.parse(raw) as Partial<ThemeConfig>;
    const validAtmosphere: AtmosphereId =
      parsed.atmosphere && parsed.atmosphere in ATMOSPHERE_PALETTES
        ? parsed.atmosphere
        : DEFAULT_THEME_CONFIG.atmosphere;
    const validSurface: SurfaceStyle =
      parsed.surface === 'glass' || parsed.surface === 'paper' || parsed.surface === 'minimal'
        ? parsed.surface
        : DEFAULT_THEME_CONFIG.surface;
    const validAccent =
      typeof parsed.customAccent === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.customAccent)
        ? parsed.customAccent
        : null;
    const validBlur =
      typeof parsed.glassBlur === 'number'
        ? Math.max(8, Math.min(28, Math.round(parsed.glassBlur)))
        : DEFAULT_THEME_CONFIG.glassBlur;
    const validOpacity =
      typeof parsed.glassOpacity === 'number'
        ? Math.max(0.48, Math.min(0.92, Number(parsed.glassOpacity.toFixed(2))))
        : DEFAULT_THEME_CONFIG.glassOpacity;
    const validLight =
      typeof parsed.lightIntensity === 'number'
        ? Math.max(0, Math.min(100, Math.round(parsed.lightIntensity)))
        : DEFAULT_THEME_CONFIG.lightIntensity;
    const validFont = parsed.fontSize === 'large' ? 'large' : 'normal';

    return {
      atmosphere: validAtmosphere,
      surface: validSurface,
      customAccent: validAccent,
      glassBlur: validBlur,
      glassOpacity: validOpacity,
      lightIntensity: validLight,
      fontSize: validFont,
    };
  } catch {
    return DEFAULT_THEME_CONFIG;
  }
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

/**
 * Computes WCAG relative luminance to pick crisp high-contrast foreground text on any accent color.
 */
export function getContrastTextForHex(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const lum = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return lum > 0.42 ? '#181512' : '#FCFBF8';
}

export function applyThemeToDocument(config: ThemeConfig): void {
  if (typeof document === 'undefined') return;
  const palette = ATMOSPHERE_PALETTES[config.atmosphere];
  const root = document.documentElement;

  if (palette.isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  root.dataset.atmosphere = config.atmosphere;
  root.dataset.surface = config.surface;

  const accent = config.customAccent || palette.defaultAccent;
  const accentRgb = hexToRgb(accent);
  const accentFg = getContrastTextForHex(accent);

  const isGlass = config.surface === 'glass';
  const isPaper = config.surface === 'paper';

  // Ensure crisp legibility even when glass transparency is adjusted
  const primaryAlpha = isGlass
    ? palette.isDark
      ? Math.max(0.56, Math.min(0.92, config.glassOpacity))
      : Math.max(0.58, Math.min(0.94, config.glassOpacity))
    : isPaper
      ? 0.96
      : 0.98;

  const elevatedAlpha = isGlass ? Math.min(0.95, primaryAlpha + 0.08) : 0.98;
  const subtleAlpha = isGlass ? Math.max(0.42, primaryAlpha - 0.14) : 0.92;
  const bubbleAlpha = isGlass ? Math.min(0.92, primaryAlpha + 0.08) : 0.96;

  root.style.setProperty('--bg-canvas', palette.canvasBg);
  root.style.setProperty('--bg-canvas-gradient', palette.canvasGradient);
  root.style.setProperty('--surface-primary', `rgba(${palette.surfaceRgb}, ${primaryAlpha})`);
  root.style.setProperty('--surface-elevated', `rgba(${palette.surfaceElevatedRgb}, ${elevatedAlpha})`);
  root.style.setProperty('--surface-subtle', `rgba(${palette.surfaceSubtleRgb}, ${subtleAlpha})`);
  root.style.setProperty('--surface-solid', `rgb(${palette.surfaceRgb})`);
  root.style.setProperty('--user-bubble-bg', `rgba(${palette.userBubbleRgb}, ${bubbleAlpha})`);
  root.style.setProperty('--step-tint-bg', `rgba(${palette.stepTintRgb}, ${bubbleAlpha})`);
  root.style.setProperty('--stage-floor-bg', `rgba(${palette.stageFloorRgb}, ${isGlass ? 0.56 : 0.88})`);

  root.style.setProperty('--border-hairline', palette.borderColor);
  root.style.setProperty('--border-strong', palette.borderStrong);
  root.style.setProperty('--rule-line', palette.ruleLine);

  root.style.setProperty('--ink-primary', palette.inkPrimary);
  root.style.setProperty('--ink-secondary', palette.inkSecondary);
  root.style.setProperty('--ink-muted', palette.inkMuted);
  root.style.setProperty('--svg-ink', palette.svgInk);

  root.style.setProperty('--accent', accent);
  root.style.setProperty('--accent-rgb', `${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}`);
  root.style.setProperty('--accent-soft', `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, ${palette.isDark ? 0.22 : 0.14})`);
  root.style.setProperty('--accent-border', `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, ${palette.isDark ? 0.55 : 0.45})`);
  root.style.setProperty('--accent-fg', accentFg);
  root.style.setProperty('--secondary-accent', palette.secondaryAccent);

  root.style.setProperty('--glass-blur', isGlass ? `${config.glassBlur}px` : '0px');
  root.style.setProperty(
    '--glass-specular-top',
    palette.isDark ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.88)'
  );
  root.style.setProperty(
    '--glass-specular-left',
    palette.isDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(255, 255, 255, 0.52)'
  );
  root.style.setProperty(
    '--glass-outer-shadow',
    palette.isDark
      ? '0 22px 48px -20px rgba(0, 0, 0, 0.62), 0 4px 16px -4px rgba(0, 0, 0, 0.36)'
      : '0 20px 44px -22px rgba(24, 28, 34, 0.16), 0 3px 12px -4px rgba(24, 28, 34, 0.07)'
  );

  root.style.setProperty('--light-intensity', String(config.lightIntensity / 100));
  root.style.setProperty('--prose-size', config.fontSize === 'large' ? '17.5px' : '15.75px');
  root.style.setProperty('--prose-size-desktop', config.fontSize === 'large' ? '18px' : '16px');
}
