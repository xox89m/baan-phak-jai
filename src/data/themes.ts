import type { AtmosphereId, SurfaceStyle, ThemeConfig } from '../types';

export interface AtmospherePalette {
  id: AtmosphereId;
  name: string;
  shortLabel: string;
  description: string;
  imagePath: string;
  backdropVeil: string;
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
    imagePath: '/themes/theme-warm.jpg',
    backdropVeil:
      'linear-gradient(180deg, rgba(247, 238, 224, 0.24) 0%, rgba(244, 232, 214, 0.14) 50%, rgba(235, 218, 196, 0.28) 100%)',
    isDark: false,
    canvasBg: '#F1E8DB',
    canvasGradient: 'linear-gradient(145deg, #F6EFE3 0%, #EFE4D4 52%, #E8D9C5 100%)',
    surfaceRgb: '255, 252, 247',
    surfaceElevatedRgb: '253, 249, 242',
    surfaceSubtleRgb: '247, 239, 227',
    userBubbleRgb: '247, 229, 218',
    stepTintRgb: '229, 239, 226',
    stageFloorRgb: '245, 234, 218',
    borderColor: 'rgba(138, 111, 86, 0.24)',
    borderStrong: 'rgba(138, 111, 86, 0.42)',
    ruleLine: 'rgba(176, 152, 126, 0.26)',
    inkPrimary: '#241C18',
    inkSecondary: '#52453B',
    inkMuted: '#726356',
    svgInk: '#4A3D34',
    defaultAccent: '#B56345',
    secondaryAccent: '#5C7A63',
    swatchPreview: ['#F6EFE3', '#E8C5A8', '#B56345'],
  },
  minimal: {
    id: 'minimal',
    name: 'มินิมอล',
    shortLabel: 'แกลเลอรีหินอ่อนสงบ',
    description: 'โทนหินอ่อนและเทาอุ่นเรียบหรู เงาใบไม้หน้าต่างและแสงธรรมชาติสงบตา',
    imagePath: '/themes/theme-minimal.jpg',
    backdropVeil:
      'linear-gradient(180deg, rgba(248, 247, 244, 0.22) 0%, rgba(242, 241, 237, 0.12) 55%, rgba(235, 233, 228, 0.26) 100%)',
    isDark: false,
    canvasBg: '#F2F1EE',
    canvasGradient: 'linear-gradient(150deg, #F7F6F3 0%, #EFEEEA 55%, #E7E5DF 100%)',
    surfaceRgb: '255, 255, 254',
    surfaceElevatedRgb: '251, 251, 249',
    surfaceSubtleRgb: '244, 243, 239',
    userBubbleRgb: '236, 238, 236',
    stepTintRgb: '232, 239, 235',
    stageFloorRgb: '240, 239, 234',
    borderColor: 'rgba(42, 42, 39, 0.16)',
    borderStrong: 'rgba(42, 42, 39, 0.30)',
    ruleLine: 'rgba(110, 108, 102, 0.18)',
    inkPrimary: '#191918',
    inkSecondary: '#4B4A46',
    inkMuted: '#6D6B65',
    svgInk: '#2F2E2B',
    defaultAccent: '#455A52',
    secondaryAccent: '#6B675E',
    swatchPreview: ['#F7F6F3', '#DCDAD3', '#455A52'],
  },
  starry: {
    id: 'starry',
    name: 'ดวงดาว',
    shortLabel: 'ท้องฟ้าครามและดาวตก',
    description: 'ฟ้ายามค่ำคืนสีน้ำเงินครามลึก ดาวระยิบระยับ ดาวตก และแสงจันทร์นวล',
    imagePath: '/themes/theme-starry.jpg',
    backdropVeil:
      'linear-gradient(180deg, rgba(9, 14, 28, 0.30) 0%, rgba(11, 18, 34, 0.22) 50%, rgba(8, 13, 25, 0.42) 100%)',
    isDark: true,
    canvasBg: '#0C1222',
    canvasGradient: 'linear-gradient(160deg, #0D1426 0%, #111A30 50%, #090E1B 100%)',
    surfaceRgb: '18, 26, 46',
    surfaceElevatedRgb: '24, 34, 58',
    surfaceSubtleRgb: '15, 22, 40',
    userBubbleRgb: '37, 49, 80',
    stepTintRgb: '24, 43, 58',
    stageFloorRgb: '19, 29, 52',
    borderColor: 'rgba(196, 214, 252, 0.20)',
    borderStrong: 'rgba(196, 214, 252, 0.38)',
    ruleLine: 'rgba(165, 186, 232, 0.14)',
    inkPrimary: '#FFFFFF',
    inkSecondary: '#D8E2F4',
    inkMuted: '#A7B6D4',
    svgInk: '#FFFFFF',
    defaultAccent: '#8EA6EA',
    secondaryAccent: '#C9B387',
    swatchPreview: ['#0D1426', '#28385E', '#8EA6EA'],
  },
  sea: {
    id: 'sea',
    name: 'ทะเล',
    shortLabel: 'เทอร์ควอยซ์ใสและฟองคลื่น',
    description: 'ฟ้าเทอร์ควอยซ์โปร่งสบาย หาดทรายอ่อน คลื่นฟองน้ำและประกายแดดผิวน้ำ',
    imagePath: '/themes/theme-sea.jpg',
    backdropVeil:
      'linear-gradient(180deg, rgba(236, 247, 248, 0.22) 0%, rgba(226, 242, 244, 0.14) 55%, rgba(236, 232, 222, 0.24) 100%)',
    isDark: false,
    canvasBg: '#E6F1F2',
    canvasGradient: 'linear-gradient(150deg, #EEF6F7 0%, #E1EFF1 52%, #EAE6DC 100%)',
    surfaceRgb: '252, 255, 255',
    surfaceElevatedRgb: '245, 251, 252',
    surfaceSubtleRgb: '234, 245, 247',
    userBubbleRgb: '220, 240, 243',
    stepTintRgb: '225, 242, 236',
    stageFloorRgb: '232, 244, 245',
    borderColor: 'rgba(30, 96, 108, 0.20)',
    borderStrong: 'rgba(30, 96, 108, 0.36)',
    ruleLine: 'rgba(54, 120, 132, 0.18)',
    inkPrimary: '#13262C',
    inkSecondary: '#39565E',
    inkMuted: '#58757D',
    svgInk: '#25424A',
    defaultAccent: '#1E7A87',
    secondaryAccent: '#C28F66',
    swatchPreview: ['#EEF6F7', '#BCE0E4', '#1E7A87'],
  },
  ocean: {
    id: 'ocean',
    name: 'มหาสมุทร',
    shortLabel: 'ลำแสงใต้น้ำและฟองอากาศ',
    description: 'สีน้ำเงินแซฟไฟร์และเขียวมรกตเข้ม ลำแสงใต้น้ำและละอองเรืองรองสงบใจ',
    imagePath: '/themes/theme-ocean.jpg',
    backdropVeil:
      'linear-gradient(180deg, rgba(6, 26, 38, 0.26) 0%, rgba(5, 20, 30, 0.24) 55%, rgba(3, 14, 22, 0.42) 100%)',
    isDark: true,
    canvasBg: '#061822',
    canvasGradient: 'linear-gradient(165deg, #092534 0%, #071B26 48%, #041118 100%)',
    surfaceRgb: '11, 36, 50',
    surfaceElevatedRgb: '16, 48, 65',
    surfaceSubtleRgb: '8, 28, 40',
    userBubbleRgb: '20, 62, 78',
    stepTintRgb: '15, 58, 62',
    stageFloorRgb: '11, 40, 54',
    borderColor: 'rgba(136, 222, 232, 0.22)',
    borderStrong: 'rgba(136, 222, 232, 0.38)',
    ruleLine: 'rgba(122, 206, 216, 0.15)',
    inkPrimary: '#FFFFFF',
    inkSecondary: '#CDE7EE',
    inkMuted: '#97C0CA',
    svgInk: '#FFFFFF',
    defaultAccent: '#4BB4C4',
    secondaryAccent: '#58B69A',
    swatchPreview: ['#092534', '#164E63', '#4BB4C4'],
  },
  nature: {
    id: 'nature',
    name: 'ธรรมชาติ',
    shortLabel: 'ใบไม้ร่วงและแสงลอดกิ่งไม้',
    description: 'โทนเขียวเซจและป่าไม้ร่มรื่น ใบไม้ปลิวแผ่ว หิ่งห้อย และแสงแดดลอดใบไม้',
    imagePath: '/themes/theme-nature.jpg',
    backdropVeil:
      'linear-gradient(180deg, rgba(238, 244, 235, 0.22) 0%, rgba(230, 238, 226, 0.14) 55%, rgba(220, 230, 215, 0.26) 100%)',
    isDark: false,
    canvasBg: '#E6ECE4',
    canvasGradient: 'linear-gradient(150deg, #EFF3EC 0%, #E4ECE0 52%, #DCE6D8 100%)',
    surfaceRgb: '252, 254, 250',
    surfaceElevatedRgb: '246, 250, 244',
    surfaceSubtleRgb: '235, 242, 232',
    userBubbleRgb: '223, 236, 219',
    stepTintRgb: '229, 239, 223',
    stageFloorRgb: '230, 240, 226',
    borderColor: 'rgba(56, 92, 66, 0.22)',
    borderStrong: 'rgba(56, 92, 66, 0.38)',
    ruleLine: 'rgba(79, 114, 88, 0.18)',
    inkPrimary: '#18241C',
    inkSecondary: '#3E5445',
    inkMuted: '#5D7464',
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
  glassBlur: 45,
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
        ? Math.max(12, Math.min(56, Math.round(parsed.glassBlur)))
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

  // Apple HIG Liquid Glass Hierarchy:
  // 1) Adaptive Regular Liquid Glass (Reading cards, letters, modals) — high Thai legibility over rich photos
  // 2) Clear Luminous Liquid Glass (Top nav, controls, Mini-Player, stamps) — translucent optical glass
  const primaryAlpha = isGlass
    ? palette.isDark
      ? Math.max(0.68, Math.min(0.92, config.glassOpacity + 0.04))
      : Math.max(0.72, Math.min(0.94, config.glassOpacity + 0.06))
    : isPaper
      ? 0.96
      : 0.98;

  const chromeAlpha = isGlass
    ? palette.isDark
      ? Math.max(0.42, Math.min(0.76, config.glassOpacity - 0.18))
      : Math.max(0.46, Math.min(0.78, config.glassOpacity - 0.16))
    : isPaper
      ? 0.94
      : 0.96;

  const elevatedAlpha = isGlass ? Math.min(0.95, primaryAlpha + 0.07) : 0.98;
  const subtleAlpha = isGlass ? Math.max(0.44, primaryAlpha - 0.18) : 0.92;
  const bubbleAlpha = isGlass ? Math.min(0.93, primaryAlpha + 0.07) : 0.96;

  root.style.setProperty('--bg-canvas', palette.canvasBg);
  root.style.setProperty('--bg-canvas-gradient', palette.canvasGradient);
  root.style.setProperty('--surface-chrome', `rgba(${palette.surfaceRgb}, ${chromeAlpha})`);
  root.style.setProperty('--surface-primary', `rgba(${palette.surfaceRgb}, ${primaryAlpha})`);
  root.style.setProperty('--surface-elevated', `rgba(${palette.surfaceElevatedRgb}, ${elevatedAlpha})`);
  root.style.setProperty('--surface-subtle', `rgba(${palette.surfaceSubtleRgb}, ${subtleAlpha})`);
  root.style.setProperty('--surface-solid', `rgb(${palette.surfaceRgb})`);
  root.style.setProperty('--user-bubble-bg', `rgba(${palette.userBubbleRgb}, ${bubbleAlpha})`);
  root.style.setProperty('--step-tint-bg', `rgba(${palette.stepTintRgb}, ${bubbleAlpha})`);
  root.style.setProperty('--stage-floor-bg', `rgba(${palette.stageFloorRgb}, ${isGlass ? 0.52 : 0.88})`);

  root.style.setProperty('--border-hairline', palette.borderColor);
  root.style.setProperty('--border-strong', palette.borderStrong);
  root.style.setProperty('--rule-line', palette.ruleLine);

  root.style.setProperty('--ink-primary', palette.inkPrimary);
  root.style.setProperty('--ink-secondary', palette.inkSecondary);
  root.style.setProperty('--ink-muted', palette.inkMuted);
  root.style.setProperty('--svg-ink', palette.svgInk);

  root.style.setProperty('--accent', accent);
  root.style.setProperty('--accent-rgb', `${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}`);
  root.style.setProperty('--accent-soft', `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, ${palette.isDark ? 0.24 : 0.14})`);
  root.style.setProperty('--accent-border', `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, ${palette.isDark ? 0.58 : 0.45})`);
  root.style.setProperty('--accent-fg', accentFg);
  root.style.setProperty('--secondary-accent', palette.secondaryAccent);

  root.style.setProperty('--glass-blur', isGlass ? `${config.glassBlur}px` : '0px');
  root.style.setProperty('--ios26-blur', isGlass ? `${Math.max(18, config.glassBlur)}px` : '0px');
  root.style.setProperty('--glass-brightness', palette.isDark ? '1.08' : '1.04');
  root.style.setProperty(
    '--glass-specular-top',
    palette.isDark ? 'rgba(255, 255, 255, 0.28)' : 'rgba(255, 255, 255, 0.92)'
  );
  root.style.setProperty(
    '--glass-specular-left',
    palette.isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.58)'
  );
  root.style.setProperty(
    '--glass-rim-peak',
    palette.isDark ? 'rgba(255, 255, 255, 0.42)' : 'rgba(255, 255, 255, 0.82)'
  );
  root.style.setProperty(
    '--glass-rim-mid',
    palette.isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.14)'
  );
  root.style.setProperty(
    '--glass-rim-tail',
    palette.isDark ? 'rgba(255, 255, 255, 0.24)' : 'rgba(255, 255, 255, 0.62)'
  );
  root.style.setProperty(
    '--glass-sheen-color',
    palette.isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.42)'
  );
  root.style.setProperty(
    '--glass-outer-shadow',
    palette.isDark
      ? '0 22px 48px -18px rgba(0, 0, 0, 0.65), 0 4px 16px -4px rgba(0, 0, 0, 0.40)'
      : '0 20px 44px -20px rgba(24, 28, 34, 0.20), 0 4px 14px -4px rgba(24, 28, 34, 0.08)'
  );

  root.style.setProperty('--light-intensity', String(config.lightIntensity / 100));
  root.style.setProperty('--prose-size', config.fontSize === 'large' ? '17.5px' : '15.75px');
  root.style.setProperty('--prose-size-desktop', config.fontSize === 'large' ? '18px' : '16px');
}
