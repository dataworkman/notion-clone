"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Sidebar } from "@/components/notion/sidebar"
import { Editor } from "@/components/notion/editor"
import type { ClientPage } from "@/lib/notion/serialize"

const SAVE_DEBOUNCE_MS = 400

function blocksForPatch(blocks: ClientPage["blocks"]) {
  return blocks.map((b) => ({
    id: b.id,
    type: b.type,
    content: b.content,
    ...(b.type === "todo" ? { checked: b.checked ?? false } : {}),
  }))
}

export default function NotionClone() {
  const router = useRouter()
  const [pages, setPages] = useState<ClientPage[]>([])
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const pagesRef = useRef(pages)
  const timersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({})

  useEffect(() => {
    pagesRef.current = pages
  }, [pages])

  const patchPage = useCallback(async (page: ClientPage) => {
    const res = await fetch(`/api/pages/${page.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        title: page.title,
        icon: page.icon ?? null,
        cover: page.cover ?? null,
        blocks: blocksForPatch(page.blocks),
      }),
    })
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      throw new Error(data.error ?? res.statusText)
    }
    const json = (await res.json()) as { page: ClientPage }
    setPages((prev) =>
      prev.map((p) => (p.id === json.page.id ? json.page : p))
    )
  }, [])

  const flushSave = useCallback(
    (pageId: string) => {
      const t = timersRef.current[pageId]
      if (t) {
        clearTimeout(t)
        delete timersRef.current[pageId]
      }
      const page = pagesRef.current.find((p) => p.id === pageId)
      if (!page) return
      patchPage(page).catch((err: Error) => {
        toast.error(err.message ?? "저장에 실패했습니다.")
      })
    },
    [patchPage]
  )

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "hidden" && selectedPageId) {
        flushSave(selectedPageId)
      }
    }
    document.addEventListener("visibilitychange", onVis)
    return () => document.removeEventListener("visibilitychange", onVis)
  }, [selectedPageId, flushSave])

  const scheduleSave = useCallback(
    (_page: ClientPage) => {
      const id = _page.id
      if (timersRef.current[id]) clearTimeout(timersRef.current[id])
      timersRef.current[id] = setTimeout(() => {
        delete timersRef.current[id]
        const latest = pagesRef.current.find((p) => p.id === id)
        if (!latest) return
        patchPage(latest).catch((err: Error) => {
          toast.error(err.message ?? "저장에 실패했습니다.")
        })
      }, SAVE_DEBOUNCE_MS)
    },
    [patchPage]
  )

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch("/api/pages", { credentials: "include" })
        if (!res.ok) {
          if (res.status === 401) router.push("/login")
          return
        }
        const data = (await res.json()) as { pages: ClientPage[] }
        if (cancelled) return
        setPages(data.pages)
        setSelectedPageId((prev) => {
          if (prev && data.pages.some((p) => p.id === prev)) return prev
          return data.pages[0]?.id ?? null
        })
      } catch {
        toast.error("페이지를 불러오지 못했습니다.")
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [router])

  const selectedPage =
    pages.find((p) => p.id === selectedPageId) ?? null

  const handleSelectPage = useCallback(
    (id: string) => {
      if (selectedPageId && selectedPageId !== id) {
        flushSave(selectedPageId)
      }
      setSelectedPageId(id)
    },
    [selectedPageId, flushSave]
  )

  const handleCreatePage = useCallback(async () => {
    if (selectedPageId) flushSave(selectedPageId)
    try {
      const res = await fetch("/api/pages", {
        method: "POST",
        credentials: "include",
      })
      if (!res.ok) {
        if (res.status === 401) router.push("/login")
        const data = (await res.json().catch(() => ({}))) as { error?: string }
        toast.error(data.error ?? "페이지를 만들 수 없습니다.")
        return
      }
      const data = (await res.json()) as { page: ClientPage }
      setPages((prev) => [...prev, data.page])
      setSelectedPageId(data.page.id)
    } catch {
      toast.error("페이지를 만들 수 없습니다.")
    }
  }, [selectedPageId, flushSave, router])

  const handleDeletePage = useCallback(
    async (id: string) => {
      const t = timersRef.current[id]
      if (t) {
        clearTimeout(t)
        delete timersRef.current[id]
      }

      const snapshot = pagesRef.current
      const prevSelected = selectedPageId
      const nextPages = snapshot.filter((p) => p.id !== id)
      const nextSelected =
        prevSelected === id ? nextPages[0]?.id ?? null : prevSelected

      setPages(nextPages)
      setSelectedPageId(nextSelected)

      try {
        const res = await fetch(`/api/pages/${id}`, {
          method: "DELETE",
          credentials: "include",
        })
        if (!res.ok) {
          setPages(snapshot)
          setSelectedPageId(prevSelected)
          const data = (await res.json().catch(() => ({}))) as { error?: string }
          toast.error(data.error ?? "삭제할 수 없습니다.")
          return
        }
      } catch {
        setPages(snapshot)
        setSelectedPageId(prevSelected)
        toast.error("삭제할 수 없습니다.")
      }
    },
    [selectedPageId]
  )

  const handleUpdatePage = useCallback(
    (updated: ClientPage) => {
      setPages((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
      scheduleSave(updated)
    },
    [scheduleSave]
  )

  const handleLogout = useCallback(async () => {
    if (selectedPageId) flushSave(selectedPageId)
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" })
      router.push("/login")
      router.refresh()
    } catch {
      toast.error("로그아웃에 실패했습니다.")
    }
  }, [selectedPageId, flushSave, router])

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background text-muted-foreground">
        불러오는 중…
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar
        pages={pages}
        selectedPageId={selectedPageId}
        onSelectPage={handleSelectPage}
        onCreatePage={handleCreatePage}
        onDeletePage={handleDeletePage}
        onLogout={handleLogout}
      />
      <Editor
        key={selectedPageId ?? "none"}
        page={selectedPage}
        onUpdatePage={handleUpdatePage}
      />
    </div>
  )
}
