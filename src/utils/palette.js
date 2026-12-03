export const PALETTE_TOKENS = {
  primary: '--accent-fill',
  secondary: '--accent-text',
  background: '--surface-canvas',
  surface: '--surface-dialog',
  text: '--text-primary',
};

const hexColor = /^#[0-9a-f]{6}$/i;

export function normalizeColor(value) {
  return typeof value === 'string' && hexColor.test(value) ? value.toLowerCase() : null;
}

export function sanitizePalette(raw) {
  return Object.fromEntries(Object.keys(PALETTE_TOKENS).flatMap((role) => {
    const color = normalizeColor(raw?.[role]);
    return color ? [[role, color]] : [];
  }));
}

const channels = (color) => [1, 3, 5].map((offset) => parseInt(color.slice(offset, offset + 2), 16));

function luminance(color) {
  const [red, green, blue] = channels(color).map((byte) => {
    const channel = byte / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return red * 0.2126 + green * 0.7152 + blue * 0.0722;
}

export function contrastRatio(a, b) {
  const first = luminance(a);
  const second = luminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function readable(preferred, background) {
  if (contrastRatio(preferred, background) >= 4.5) return preferred;
  return contrastRatio('#ffffff', background) >= contrastRatio('#000000', background)
    ? '#ffffff'
    : '#000000';
}

function mixBackground(background, ink, amount) {
  const source = channels(background);
  const mixed = channels(ink).map((value, index) => Math.round(
    source[index] + (value - source[index]) * amount,
  ));
  const hex = '#' + mixed.map((value) => value.toString(16).padStart(2, '0')).join('');
  return contrastRatio(hex, ink) >= 4.5 ? hex : background;
}

export function resolvePalette(colors) {
  const { background, surface, text, primary, secondary } = colors;
  const surfaceText = readable(text, surface);
  const canvasText = readable(text, background);
  const surfaceAccent = contrastRatio(secondary, surface) >= 4.5 ? secondary : surfaceText;
  const canvasAccent = contrastRatio(secondary, background) >= 4.5 ? secondary : canvasText;
  const actionInk = readable(text, primary);
  const safeInset = mixBackground(surface, surfaceText, 0.06);
  const safeControl = mixBackground(surface, surfaceText, 0.12);
  const safeHover = mixBackground(surface, surfaceText, 0.18);
  const fitsSurfaceLayers = [safeInset, safeControl, safeHover].every((layer) => (
    contrastRatio(surfaceAccent, layer) >= 4.5
  ));
  const accent = fitsSurfaceLayers ? surfaceAccent : surfaceText;

  return {
    tokens: {
      '--surface-canvas': background,
      '--frame-paint': background,
      '--surface-dialog': surface,
      '--surface-inset': safeInset,
      '--surface-control': safeControl,
      '--surface-hover': safeHover,
      '--text-primary': surfaceText,
      '--text-muted': surfaceText,
      '--accent-text': accent,
      '--accent-fill': primary,
      '--accent-ink': actionInk,
      '--accent-hover': mixBackground(primary, actionInk, 0.12),
      '--border-subtle': secondary,
      '--border-control': surfaceText,
      '--focus-ring': surfaceText,
      '--palette-canvas-text': canvasText,
      '--palette-canvas-accent': canvasAccent,
      '--palette-menu-secondary': secondary,
      '--palette-menu-scheme': luminance(background) >= 0.25 ? 'light' : 'dark',
    },
    textAdjusted: surfaceText !== text || canvasText !== text,
    accentAdjusted: accent !== secondary || canvasAccent !== secondary,
  };
}

// Keep this list in one place so disabling palette mode clears every inline override.
export const PALETTE_OVERRIDE_TOKENS = Object.keys(resolvePalette({
  background: '#ffffff', surface: '#ffffff', text: '#000000', primary: '#222222', secondary: '#333333',
}).tokens);
