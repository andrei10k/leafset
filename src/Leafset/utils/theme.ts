import type { CSSProperties } from 'react'
import type { LeafsetTheme } from '../types'

const VARS: Record<keyof LeafsetTheme, string> = {
  canvas: '--ls-canvas',
  panel: '--ls-panel',
  surface: '--ls-surface',
  ink: '--ls-ink',
  inkSoft: '--ls-ink-2',
  muted: '--ls-muted',
  line: '--ls-line',
  lineStrong: '--ls-line-strong',
  accent: '--ls-accent',
  accentInk: '--ls-accent-ink',
  danger: '--ls-danger',
  radius: '--ls-radius',
  radiusSmall: '--ls-radius-sm',
  font: '--ls-font',
  mono: '--ls-mono'
}

/**
 * Maps a theme object to the CSS custom properties the stylesheet reads.
 * Exported so a host can theme markup outside the component with the same
 * tokens, for example a toolbar of their own next to `<Leafset />`.
 */
export function themeToStyle(theme?: LeafsetTheme): CSSProperties {
  if (!theme) return {}
  const style: Record<string, string> = {}
  for (const key of Object.keys(VARS) as Array<keyof LeafsetTheme>) {
    const value = theme[key]
    if (value) style[VARS[key]] = value
  }
  return style as CSSProperties
}
