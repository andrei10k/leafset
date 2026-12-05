/**
 * Design tokens for the built-in blocks. Everything ends up inline, so these
 * are plain strings rather than CSS custom properties: the exported HTML has
 * to stand on its own.
 */
export const SANS = "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif"
export const SERIF = "Georgia, 'Iowan Old Style', 'Times New Roman', serif"

export const INK = '#1B1917'
export const SOFT = '#4A443E'
export const MUTED = '#7A736A'
export const LINE = '#E3DED6'
export const PAPER = '#FBF8F3'

export const ACCENT = '#B4521E'
export const ACCENT_SOFT = '#F8EDE5'

/** Small caps label used for eyebrows and table headers. */
export const label = (color: string, size = '9.5px', spacing = '.2em'): string =>
  `font:600 ${size}/1 ${SANS};letter-spacing:${spacing};text-transform:uppercase;color:${color}`
