import type { Civilisation } from './i18n/civilisation'

// Palettes use six-digit sRGB. Prefer the game's ivory and gold lettering
// whenever it is legible, with a dark foreground for the brightest fabrics.
export function luminance(hex: string) {
  const linear = (i: number) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * linear(1) + 0.7152 * linear(3) + 0.0722 * linear(5)
}
export function foreground(paper: string, preferred: string) {
  const p = luminance(paper) + 0.05
  const contrast = (ink: string) => {
    const a = luminance(ink) + 0.05
    return Math.max(a / p, p / a)
  }
  for (const colour of [preferred, '#161126', '#ffffff']) if (contrast(colour) >= 4.5) return colour
  return '#000000'
}

export function courtPalette(theme: Civilisation['theme']) {
  return {
    ...theme,
    'accent-ink': foreground(theme.accent, '#ffebba'),
    'field-ink': foreground(theme.field, '#fff6e3'),
  }
}
