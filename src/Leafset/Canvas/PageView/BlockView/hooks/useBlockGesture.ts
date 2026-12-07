import { clampToPage, snapBox, type Box, type Guide } from '../../../../../document'

export type ResizeDirection = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'

export interface GestureOptions {
  zoom: number
  page: { width: number; height: number }
  /** Other blocks on the same page, for snapping. */
  others: Box[]
  threshold: number
  onBegin: () => void
  onMove: (patch: { x?: number; y?: number; width?: number; height?: number }) => void
  onCommit: () => void
  onGuides: (guides: Guide[]) => void
}

const MIN_SIZE = 24

export interface GestureHandlers {
  startMove: (event: React.PointerEvent, block: Box) => void
  startResize: (event: React.PointerEvent, block: Box, direction: ResizeDirection) => void
}

export function createGestureHandlers(options: GestureOptions): GestureHandlers {
  const track = (
    event: React.PointerEvent,
    compute: (dx: number, dy: number) => { x?: number; y?: number; width?: number; height?: number }
  ) => {
    event.preventDefault()
    event.stopPropagation()
    const startX = event.clientX
    const startY = event.clientY
    options.onBegin()

    const handleMove = (moveEvent: PointerEvent) => {
      const dx = (moveEvent.clientX - startX) / options.zoom
      const dy = (moveEvent.clientY - startY) / options.zoom
      options.onMove(compute(dx, dy))
    }

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      window.removeEventListener('pointercancel', handleUp)
      options.onGuides([])
      options.onCommit()
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    window.addEventListener('pointercancel', handleUp)
  }

  return {
    startMove(event, block) {
      track(event, (dx, dy) => {
        const target = { x: block.x + dx, y: block.y + dy, width: block.width, height: block.height }
        const snapped = snapBox(target, options.others, options.page, options.threshold)
        const clamped = clampToPage({ ...target, x: snapped.x, y: snapped.y }, options.page)
        options.onGuides(snapped.guides)
        return { x: Math.round(clamped.x), y: Math.round(clamped.y) }
      })
    },

    startResize(event, block, direction) {
      track(event, (dx, dy) => {
        let width = block.width
        let height = block.height
        let x = block.x
        let y = block.y

        if (direction.includes('e')) width = block.width + dx
        if (direction.includes('s')) height = block.height + dy
        if (direction.includes('w')) width = block.width - dx
        if (direction.includes('n')) height = block.height - dy

        width = Math.max(MIN_SIZE, width)
        height = Math.max(MIN_SIZE, height)

        if (direction.includes('w')) x = block.x + block.width - width
        if (direction.includes('n')) y = block.y + block.height - height

        if (x < 0) {
          width += x
          x = 0
        }
        if (y < 0) {
          height += y
          y = 0
        }

        width = Math.min(width, options.page.width - x)
        height = Math.min(height, options.page.height - y)

        return {
          x: Math.round(x),
          y: Math.round(y),
          width: Math.round(Math.max(MIN_SIZE, width)),
          height: Math.round(Math.max(MIN_SIZE, height))
        }
      })
    }
  }
}

export const RESIZE_HANDLES: Array<{ direction: ResizeDirection; className: string }> = [
  { direction: 'nw', className: 'ls-handle-nw' },
  { direction: 'n', className: 'ls-handle-n' },
  { direction: 'ne', className: 'ls-handle-ne' },
  { direction: 'e', className: 'ls-handle-e' },
  { direction: 'se', className: 'ls-handle-se' },
  { direction: 's', className: 'ls-handle-s' },
  { direction: 'sw', className: 'ls-handle-sw' },
  { direction: 'w', className: 'ls-handle-w' }
]
