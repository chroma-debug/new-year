export const THEMES = {
  'obsidian-gold': {
    id: 'obsidian-gold',
    name: 'Obsidian Brass',
    bgMode: 'gradient',
    color1: '#0c0d10',
    color2: '#1b1916',
    textColor: '#f5f2eb',
    accentColor: '#d4b475',
    angle: 145,
    isLight: false,
  },
  'warm-paper': {
    id: 'warm-paper',
    name: 'Warm Paper',
    bgMode: 'solid',
    color1: '#f4f0e8',
    color2: '#e9e2d4',
    textColor: '#181715',
    accentColor: '#8c5a2b',
    angle: 160,
    isLight: true,
  },
  'slate-cobalt': {
    id: 'slate-cobalt',
    name: 'Slate Cobalt',
    bgMode: 'gradient',
    color1: '#0c121e',
    color2: '#162844',
    textColor: '#f3f6fa',
    accentColor: '#7eb6ff',
    angle: 160,
    isLight: false,
  },
  'terracotta-dusk': {
    id: 'terracotta-dusk',
    name: 'Terracotta Dusk',
    bgMode: 'gradient',
    color1: '#1d100e',
    color2: '#461e17',
    textColor: '#fbf5f0',
    accentColor: '#e89b72',
    angle: 150,
    isLight: false,
  },
  'forest-sage': {
    id: 'forest-sage',
    name: 'Forest Sage',
    bgMode: 'gradient',
    color1: '#0e1713',
    color2: '#1b2e24',
    textColor: '#f1f5f2',
    accentColor: '#9ec5ab',
    angle: 155,
    isLight: false,
  },
  'espresso-cream': {
    id: 'espresso-cream',
    name: 'Espresso Cream',
    bgMode: 'gradient',
    color1: '#181311',
    color2: '#2c221d',
    textColor: '#f7f1ea',
    accentColor: '#dfc3a3',
    angle: 140,
    isLight: false,
  },
  'crimson-noir': {
    id: 'crimson-noir',
    name: 'Crimson Noir',
    bgMode: 'radial',
    color1: '#3b0d14',
    color2: '#0c090b',
    textColor: '#faf4f4',
    accentColor: '#f08a96',
    angle: 135,
    isLight: false,
  },
  'mist-concrete': {
    id: 'mist-concrete',
    name: 'Mist Concrete',
    bgMode: 'gradient',
    color1: '#e6e8ea',
    color2: '#cfd4d8',
    textColor: '#121417',
    accentColor: '#374151',
    angle: 165,
    isLight: true,
  },
};

export function hexToRgba(hex, alpha) {
  const clean = String(hex || '#000000').replace('#', '');
  const full =
    clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function isLightHex(hex) {
  const clean = String(hex || '#000000').replace('#', '');
  const full =
    clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62;
}

export function resolveCardStyle(card) {
  const preset = THEMES[card?.theme] || THEMES['obsidian-gold'];
  const cs = card?.custom_style || {};
  const bgMode = cs.bgMode || preset.bgMode || 'gradient';
  const color1 = cs.color1 || preset.color1;
  const color2 = cs.color2 || preset.color2;
  const textColor = cs.textColor || preset.textColor;
  const accentColor = cs.accentColor || preset.accentColor;
  const angle = Number.isFinite(Number(cs.angle)) ? Number(cs.angle) : preset.angle;
  const frame = cs.frame || 'hairline';
  const align = cs.align || (card?.layout === 'word' ? 'center' : 'left');
  const radius = cs.radius || 'soft';

  let backgroundCss = color1;
  if (bgMode === 'gradient') {
    backgroundCss = `linear-gradient(${angle}deg, ${color1} 0%, ${color2} 100%)`;
  } else if (bgMode === 'radial') {
    backgroundCss = `radial-gradient(circle at 22% 18%, ${color1} 0%, ${color2} 85%)`;
  }

  const light = isLightHex(color1);
  const radiusPx = radius === 'sharp' ? '6px' : radius === 'rounded' ? '28px' : '16px';
  const radiusNum = radius === 'sharp' ? 18 : radius === 'rounded' ? 72 : 44;

  return {
    bgMode,
    color1,
    color2,
    textColor,
    mutedColor: hexToRgba(textColor, 0.72),
    accentColor,
    borderColor: hexToRgba(textColor, light ? 0.16 : 0.18),
    surfaceTint: hexToRgba(textColor, light ? 0.06 : 0.07),
    angle,
    frame,
    align,
    radius,
    radiusPx,
    radiusNum,
    backgroundCss,
    isLight: light,
  };
}

export const FONTS = {
  editorial: {
    id: 'editorial',
    name: 'Editorial Serif',
    titleFont: '"Playfair Display", Georgia, serif',
    canvasTitleFont: '700 {size}px "Playfair Display", Georgia, serif',
    bodyFont: '"Plus Jakarta Sans", sans-serif',
  },
  geometric: {
    id: 'geometric',
    name: 'Modern Grotesk',
    titleFont: '"Space Grotesk", sans-serif',
    canvasTitleFont: '700 {size}px "Space Grotesk", sans-serif',
    bodyFont: '"Plus Jakarta Sans", sans-serif',
  },
  bold: {
    id: 'bold',
    name: 'Bold Sans',
    titleFont: '"Plus Jakarta Sans", sans-serif',
    canvasTitleFont: '800 {size}px "Plus Jakarta Sans", sans-serif',
    bodyFont: '"Plus Jakarta Sans", sans-serif',
  },
  mono: {
    id: 'mono',
    name: 'Studio Mono',
    titleFont: '"JetBrains Mono", monospace',
    canvasTitleFont: '600 {size}px "JetBrains Mono", monospace',
    bodyFont: '"Plus Jakarta Sans", sans-serif',
  },
  script: {
    id: 'script',
    name: 'Handwritten',
    titleFont: '"Caveat", cursive',
    canvasTitleFont: '700 {size}px "Caveat", cursive',
    bodyFont: '"Plus Jakarta Sans", sans-serif',
  },
};

export const LAYOUTS = [
  { id: 'quote', name: 'Statement', desc: 'Clean headline & reflection' },
  { id: 'bars', name: 'Resolution Bars', desc: 'Trackable progress bars' },
  { id: 'checklist', name: 'Milestones', desc: 'Up to 5 actionable steps' },
  { id: 'manifesto', name: 'Manifesto', desc: 'Editorial framed print' },
  { id: 'word', name: 'Word of 2027', desc: 'Centered anchor word' },
];

export const CATEGORIES = [
  'All',
  'Creativity',
  'Health',
  'Career',
  'Mindfulness',
  'Travel',
  'Relationships',
  'Finance',
  'Personal',
];

export const ASPECTS = {
  '9:16': { id: '9:16', label: 'IG Story / Reels', ratio: '9 / 16', width: 1080, height: 1920 },
  '4:5': { id: '4:5', label: 'IG Post', ratio: '4 / 5', width: 1080, height: 1350 },
  '1:1': { id: '1:1', label: 'Square / X', ratio: '1 / 1', width: 1080, height: 1080 },
};

export const ACCENT_MARKS = ['✦', '↗', '◎', '✺', '◆', '❋', '✧', '—', '★', '🔥', '🌿', '🥂'];
