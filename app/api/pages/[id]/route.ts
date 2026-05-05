import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth/session"
import { dbPageToClient } from "@/lib/notion/serialize"
import type { DbPageRow } from "@/lib/notion/serialize"
import { pageUpdateBodySchema } from "@/lib/notion/validation"
import { createSupabaseServerClient } from "@/lib/supabase/server"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: Request, context: RouteContext) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await context.params
  const supabase = await createSupabaseServerClient()
  const { data: page, error } = await supabase
    .from("pages")
    .select("id, user_id, title, icon, cover, sort_order, created_at, updated_at, blocks(id, page_id, type, content, checked, order)")
    .eq("id", id)
    .eq("user_id", session.id)
    .maybeSingle()

  if (error) {
    console.error(error)
    return NextResponse.json({ error: "불러오기에 실패했습니다." }, { status: 500 })
  }
  if (!page) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  return NextResponse.json({ page: dbPageToClient(page as DbPageRow) })
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await context.params
  const supabase = await createSupabaseServerClient()

  const { data: existing, error: exErr } = await supabase
    .from("pages")
    .select("id, user_id, title, icon, cover, sort_order, created_at, updated_at, blocks(id, page_id, type, content, checked, order)")
    .eq("id", id)
    .eq("user_id", session.id)
    .maybeSingle()

  if (exErr) {
    console.error(exErr)
    return NextResponse.json({ error: "저장에 실패했습니다." }, { status: 500 })
  }
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  let json: unknown
  try {
    json = await request.json()
  } catch {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 })
  }

  const parsed = pageUpdateBodySchema.safeParse(json)
  if (!parsed.success) {
    return NextResponse.json({ error: "입력을 확인해 주세요." }, { status: 400 })
  }

  const { title, icon, cover, blocks } = parsed.data

  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  }
  if (title !== undefined) patch.title = title
  if (icon !== undefined) patch.icon = icon
  if (cover !== undefined) patch.cover = cover

  const { error: upErr } = await supabase.from("pages").update(patch).eq("id", id)
  if (upErr) {
    console.error(upErr)
    return NextResponse.json({ error: "저장에 실패했습니다." }, { status: 500 })
  }

  if (blocks) {
    const { error: delErr } = await supabase.from("blocks").delete().eq("page_id", id)
    if (delErr) {
      console.error(delErr)
      return NextResponse.json({ error: "저장에 실패했습니다." }, { status: 500 })
    }
    if (blocks.length > 0) {
      const { error: insErr } = await supabase.from("blocks").insert(
        blocks.map((b, index) => ({
          id: b.id,
          page_id: id,
          type: b.type,
          content: b.content,
          checked: b.checked ?? false,
          order: index,
        }))
      )
      if (insErr) {
        console.error(insErr)
        return NextResponse.json({ error: "저장에 실패했습니다." }, { status: 500 })
      }
    }
  }

  const { data: page, error: fetchErr } = await supabase
    .from("pages")
    .select("id, user_id, title, icon, cover, sort_order, created_at, updated_at, blocks(id, page_id, type, content, checked, order)")
    .eq("id", id)
    .single()

  if (fetchErr || !page) {
    console.error(fetchErr)
    return NextResponse.json({ error: "저장에 실패했습니다." }, { status: 500 })
  }

  return NextResponse.json({ page: dbPageToClient(page as DbPageRow) })
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await context.params
  const supabase = await createSupabaseServerClient()
  const { data: deleted, error } = await supabase
    .from("pages")
    .delete()
    .eq("id", id)
    .eq("user_id", session.id)
    .select("id")

  if (error) {
    console.error(error)
    return NextResponse.json({ error: "삭제에 실패했습니다." }, { status: 500 })
  }
  if (!deleted?.length) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  return NextResponse.json({ ok: true })
}
