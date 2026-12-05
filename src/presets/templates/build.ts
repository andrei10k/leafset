import type { Block } from '../../document'
import type { BlockDefinition } from '../../editor/types'
import { blocks } from '../blocks'

export function preset(blockId: string): BlockDefinition {
  const definition = blocks.find(candidate => candidate.id === blockId)
  if (!definition) throw new Error(`Unknown preset block: ${blockId}`)
  return definition
}

/** Places a preset block on a page, optionally overriding its size. */
export function place(
  id: string,
  blockId: string,
  x: number,
  y: number,
  width?: number,
  height?: number
): Block {
  const definition = preset(blockId)
  return {
    id,
    type: 'html',
    html: definition.html,
    data: { name: definition.name, category: definition.category },
    x,
    y,
    width: width ?? definition.defaultWidth,
    height: height ?? definition.defaultHeight
  }
}
