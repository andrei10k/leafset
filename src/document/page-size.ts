import type { PageSize, PageSizeName, ResolvedPageSize } from './types'

/** ISO 216 and US sizes, in millimetres. */
export const PAGE_SIZES: Record<PageSizeName, { widthMm: number; heightMm: number }> = {
  a3: { widthMm: 297, heightMm: 420 },
  a4: { widthMm: 210, heightMm: 297 },
  a5: { widthMm: 148, heightMm: 210 },
  letter: { widthMm: 215.9, heightMm: 279.4 },
  legal: { widthMm: 215.9, heightMm: 355.6 }
}

/** CSS pixels per millimetre at the standard 96dpi. */
export const PX_PER_MM = 96 / 25.4

export const mmToPx = (mm: number): number => round(mm * PX_PER_MM)

export const pxToMm = (px: number): number => round(px / PX_PER_MM)

const round = (value: number): number => Math.round(value * 100) / 100

export function resolvePageSize(size: PageSize = 'letter'): ResolvedPageSize {
  const mm = typeof size === 'string' ? PAGE_SIZES[size] : size
  const widthMm = mm?.widthMm ?? PAGE_SIZES.letter.widthMm
  const heightMm = mm?.heightMm ?? PAGE_SIZES.letter.heightMm
  return {
    name: typeof size === 'string' ? size : `${widthMm}x${heightMm}mm`,
    widthMm,
    heightMm,
    widthPx: mmToPx(widthMm),
    heightPx: mmToPx(heightMm)
  }
}
