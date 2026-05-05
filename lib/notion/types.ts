export const BLOCK_TYPES = [
  "paragraph",
  "heading1",
  "heading2",
  "heading3",
  "bulleted",
  "numbered",
  "todo",
  "quote",
  "divider",
] as const

export type ClientBlockType = (typeof BLOCK_TYPES)[number]

export type ClientBlock = {
  id: string
  type: ClientBlockType
  content: string
  checked?: boolean
}

export type ClientPage = {
  id: string
  title: string
  icon?: string
  cover?: string
  blocks: ClientBlock[]
}
