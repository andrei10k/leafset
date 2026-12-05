import type { BlockDefinition } from '../../editor/types'
import { headerBlocks } from './header'
import { textBlocks } from './text'
import { detailsBlocks } from './details'
import { tableBlocks, totalsBlocks } from './table'
import { noteBlocks, signatureBlocks } from './notes'
import { footerBlocks, mediaBlocks } from './footer'

/**
 * The built-in block library. Pass it to `<Leafset blocks={blocks} />`, or
 * pick the categories you need and add your own.
 */
export const blocks: BlockDefinition[] = [
  ...headerBlocks,
  ...textBlocks,
  ...detailsBlocks,
  ...tableBlocks,
  ...totalsBlocks,
  ...noteBlocks,
  ...signatureBlocks,
  ...footerBlocks,
  ...mediaBlocks
]

export const blockCategories = [...new Set(blocks.map(block => block.category))]

export function blocksByCategory(category: string): BlockDefinition[] {
  return blocks.filter(block => block.category === category)
}

export { headerBlocks, textBlocks, detailsBlocks, tableBlocks, totalsBlocks, noteBlocks, signatureBlocks, footerBlocks, mediaBlocks }
