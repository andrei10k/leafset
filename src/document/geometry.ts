export interface Box {
  x: number
  y: number
  width: number
  height: number
}

export interface Guide {
  axis: 'x' | 'y'
  at: number
}

export interface SnapResult {
  x: number
  y: number
  guides: Guide[]
}

interface PageBox {
  width: number
  height: number
}

const CANDIDATES = (box: Box, others: Box[], page: PageBox) => ({
  x: [
    { at: 0, guide: 0 },
    { at: (page.width - box.width) / 2, guide: page.width / 2 },
    { at: page.width - box.width, guide: page.width },
    ...others.flatMap(other => [
      { at: other.x, guide: other.x },
      { at: other.x + other.width - box.width, guide: other.x + other.width },
      { at: other.x + (other.width - box.width) / 2, guide: other.x + other.width / 2 }
    ])
  ],
  y: [
    { at: 0, guide: 0 },
    { at: (page.height - box.height) / 2, guide: page.height / 2 },
    { at: page.height - box.height, guide: page.height },
    ...others.flatMap(other => [
      { at: other.y, guide: other.y },
      { at: other.y + other.height - box.height, guide: other.y + other.height },
      { at: other.y + (other.height - box.height) / 2, guide: other.y + other.height / 2 }
    ])
  ]
})

function nearest(options: Array<{ at: number; guide: number }>, target: number, threshold: number) {
  let best: { value: number; guide: number; distance: number } | null = null
  for (const option of options) {
    const distance = Math.abs(option.at - target)
    if (distance <= threshold && (!best || distance < best.distance)) {
      best = { value: option.at, guide: option.guide, distance }
    }
  }
  return best
}

export function clampToPage(box: Box, page: PageBox): Box {
  return {
    ...box,
    x: Math.max(0, Math.min(box.x, Math.max(0, page.width - box.width))),
    y: Math.max(0, Math.min(box.y, Math.max(0, page.height - box.height)))
  }
}

/** Snaps a box to page edges, page centre and the edges/centres of other boxes. */
export function snapBox(box: Box, others: Box[], page: PageBox, threshold = 6): SnapResult {
  const candidates = CANDIDATES(box, others, page)
  const guides: Guide[] = []

  const snappedX = nearest(candidates.x, box.x, threshold)
  const snappedY = nearest(candidates.y, box.y, threshold)

  const x = snappedX ? snappedX.value : box.x
  const y = snappedY ? snappedY.value : box.y

  if (snappedX) guides.push({ axis: 'x', at: snappedX.guide })
  if (snappedY) guides.push({ axis: 'y', at: snappedY.guide })

  return { x, y, guides }
}
