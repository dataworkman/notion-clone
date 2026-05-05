import {
  BLOCK_TYPES,
  type ClientBlock,
  type ClientBlockType,
  type ClientPage,
} from "./types"

export { BLOCK_TYPES }
export type { ClientBlock, ClientBlockType, ClientPage }

export type DbBlockRow = {
  id: string
  page_id: string
  type: string
  content: string
  checked: boolean
  order: number
}

export type DbPageRow = {
  id: string
  user_id: string
  title: string
  icon: string | null
  cover: string | null
  sort_order: number
  created_at: string
  updated_at: string
  blocks: DbBlockRow[] | null
}

export function dbPageToClient(page: DbPageRow): ClientPage {
  const rawBlocks = page.blocks ?? []
  const blocks = [...rawBlocks].sort((a, b) => a.order - b.order)
  return {
    id: page.id,
    title: page.title,
    icon: page.icon ?? undefined,
    cover: page.cover ?? undefined,
    blocks: blocks.map((b) => ({
      id: b.id,
      type: b.type as ClientBlockType,
      content: b.content,
      ...(b.type === "todo" ? { checked: b.checked } : {}),
    })),
  }
}
