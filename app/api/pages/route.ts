import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth/session"
import { dbPageToClient } from "@/lib/notion/serialize"
import type { DbPageRow } from "@/lib/notion/serialize"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export async function GET() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const supabase = await createSupabaseServerClient()
  const { data: pages, error } = await supabase
    .from("pages")
    .select("id, user_id, title, icon, cover, sort_order, created_at, updated_at, blocks(id, page_id, type, content, checked, order)")
    .eq("user_id", session.id)
    .order("sort_order", { ascending: true })
    .order("updated_at", { ascending: false })

  if (error) {
    console.error(error)
    return NextResponse.json({ error: "페이지를 불러오지 못했습니다." }, { status: 500 })
  }

  const rows = (pages ?? []) as DbPageRow[]
  return NextResponse.json({ pages: rows.map(dbPageToClient) })
}

export async function POST() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const supabase = await createSupabaseServerClient()

  const { data: maxRows } = await supabase
    .from("pages")
    .select("sort_order")
    .eq("user_id", session.id)
    .order("sort_order", { ascending: false })
    .limit(1)

  const maxOrder = maxRows?.[0]?.sort_order
  const sortOrder = (typeof maxOrder === "number" ? maxOrder : 0) + 1

  const { data: page, error: insErr } = await supabase
    .from("pages")
    .insert({
      user_id: session.id,
      title: "",
      icon: "📄",
      sort_order: sortOrder,
    })
    .select("id, user_id, title, icon, cover, sort_order, created_at, updated_at")
    .single()

  if (insErr || !page) {
    console.error(insErr)
    return NextResponse.json({ error: "페이지를 만들 수 없습니다." }, { status: 500 })
  }

  const { error: blockErr } = await supabase.from("blocks").insert({
    page_id: page.id,
    type: "paragraph",
    content: "",
    checked: false,
    order: 0,
  })

  if (blockErr) {
    console.error(blockErr)
    await supabase.from("pages").delete().eq("id", page.id)
    return NextResponse.json({ error: "페이지를 만들 수 없습니다." }, { status: 500 })
  }

  const { data: full, error: fetchErr } = await supabase
    .from("pages")
    .select("id, user_id, title, icon, cover, sort_order, created_at, updated_at, blocks(id, page_id, type, content, checked, order)")
    .eq("id", page.id)
    .single()

  if (fetchErr || !full) {
    console.error(fetchErr)
    return NextResponse.json({ error: "페이지를 불러오지 못했습니다." }, { status: 500 })
  }

  return NextResponse.json({ page: dbPageToClient(full as DbPageRow) }, { status: 201 })
}
