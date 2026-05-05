import { z } from "zod"
import { BLOCK_TYPES } from "./types"

const blockTypeSchema = z.enum(BLOCK_TYPES)

export const clientBlockSchema = z.object({
  id: z.string().min(1),
  type: blockTypeSchema,
  content: z.string(),
  checked: z.boolean().optional(),
})

export const pageUpdateBodySchema = z.object({
  title: z.string().optional(),
  icon: z.string().nullable().optional(),
  cover: z.string().nullable().optional(),
  blocks: z.array(clientBlockSchema).optional(),
})
