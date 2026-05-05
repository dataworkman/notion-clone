"use client"

import { useState, useRef, useEffect, useLayoutEffect } from "react"
import {
  MessageSquare,
  Clock,
  Star,
  MoreHorizontal,
  ChevronRight,
  Smile,
  Image as ImageIcon,
  Link,
  AtSign,
  Calendar,
  Code,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Minus,
  ChevronDown,
  Plus,
  GripVertical,
  Type,
  Heading1,
  Heading2,
  Heading3,
  AlignLeft,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface Block {
  id: string
  type: "paragraph" | "heading1" | "heading2" | "heading3" | "bulleted" | "numbered" | "todo" | "quote" | "divider"
  content: string
  checked?: boolean
}

interface Page {
  id: string
  title: string
  icon?: string
  cover?: string
  blocks: Block[]
}

interface EditorProps {
  page: Page | null
  onUpdatePage: (page: Page) => void
}

const BLOCK_MENU_ITEMS = [
  { type: "paragraph", icon: AlignLeft, label: "텍스트", description: "일반 텍스트를 작성합니다." },
  { type: "heading1", icon: Heading1, label: "제목 1", description: "큰 섹션 제목" },
  { type: "heading2", icon: Heading2, label: "제목 2", description: "중간 섹션 제목" },
  { type: "heading3", icon: Heading3, label: "제목 3", description: "작은 섹션 제목" },
  { type: "bulleted", icon: List, label: "글머리 기호 목록", description: "간단한 글머리 기호 목록" },
  { type: "numbered", icon: ListOrdered, label: "번호 매기기 목록", description: "번호가 매겨진 목록" },
  { type: "todo", icon: CheckSquare, label: "할 일 목록", description: "할 일 목록으로 작업 추적" },
  { type: "quote", icon: Quote, label: "인용", description: "인용문 캡처" },
  { type: "divider", icon: Minus, label: "구분선", description: "블록을 시각적으로 구분" },
]

export function Editor({ page, onUpdatePage }: EditorProps) {
  const [showIconPicker, setShowIconPicker] = useState(false)
  const [hoveredBlockId, setHoveredBlockId] = useState<string | null>(null)
  const [showBlockMenu, setShowBlockMenu] = useState<string | null>(null)

  if (!page) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="text-6xl mb-4">📝</div>
          <h2 className="text-xl font-medium text-foreground mb-2">
            페이지를 선택하세요
          </h2>
          <p className="text-muted-foreground">
            왼쪽 사이드바에서 페이지를 선택하거나 새 페이지를 만드세요
          </p>
        </div>
      </div>
    )
  }

  const updateTitle = (title: string) => {
    onUpdatePage({ ...page, title })
  }

  const updateIcon = (icon: string) => {
    onUpdatePage({ ...page, icon })
    setShowIconPicker(false)
  }

  const updateBlock = (blockId: string, updates: Partial<Block>) => {
    const newBlocks = page.blocks.map((block) =>
      block.id === blockId ? { ...block, ...updates } : block
    )
    onUpdatePage({ ...page, blocks: newBlocks })
  }

  const newBlockId = () =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`

  const addBlock = (afterBlockId?: string, type: Block["type"] = "paragraph") => {
    const newBlock: Block = {
      id: newBlockId(),
      type,
      content: "",
    }
    
    if (afterBlockId) {
      const index = page.blocks.findIndex((b) => b.id === afterBlockId)
      const newBlocks = [...page.blocks]
      newBlocks.splice(index + 1, 0, newBlock)
      onUpdatePage({ ...page, blocks: newBlocks })
    } else {
      onUpdatePage({ ...page, blocks: [...page.blocks, newBlock] })
    }
    setShowBlockMenu(null)
  }

  const deleteBlock = (blockId: string) => {
    if (page.blocks.length <= 1) return
    const newBlocks = page.blocks.filter((b) => b.id !== blockId)
    onUpdatePage({ ...page, blocks: newBlocks })
  }

  const handleKeyDown = (e: React.KeyboardEvent, blockId: string) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      addBlock(blockId)
    }
    if (e.key === "Backspace") {
      const block = page.blocks.find((b) => b.id === blockId)
      if (block && block.content === "") {
        e.preventDefault()
        deleteBlock(blockId)
      }
    }
    if (e.key === "/" && page.blocks.find(b => b.id === blockId)?.content === "") {
      setShowBlockMenu(blockId)
    }
  }

  const EMOJI_LIST = ["📄", "📝", "📋", "📌", "📎", "🗂️", "📁", "🎯", "💡", "⭐", "🔥", "✨", "🚀", "💻", "📊", "📈", "🎨", "🎵", "📸", "🎬"]

  return (
    <div className="flex-1 flex flex-col bg-background overflow-hidden">
      {/* Top Bar */}
      <header className="h-11 flex items-center justify-between px-3 border-b border-border shrink-0">
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <span>{page.icon || "📄"}</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground">{page.title || "제목 없음"}</span>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-1.5 hover:bg-secondary rounded transition-colors">
            <MessageSquare className="w-4 h-4 text-muted-foreground" />
          </button>
          <button className="p-1.5 hover:bg-secondary rounded transition-colors">
            <Clock className="w-4 h-4 text-muted-foreground" />
          </button>
          <button className="p-1.5 hover:bg-secondary rounded transition-colors">
            <Star className="w-4 h-4 text-muted-foreground" />
          </button>
          <button className="px-3 py-1.5 text-sm text-foreground hover:bg-secondary rounded transition-colors">
            공유
          </button>
          <button className="p-1.5 hover:bg-secondary rounded transition-colors">
            <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </header>

      {/* Editor Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-24 py-16">
          {/* Page Header */}
          <div className="mb-4">
            {/* Icon */}
            <div className="relative mb-4">
              <button
                onClick={() => setShowIconPicker(!showIconPicker)}
                className="text-6xl hover:bg-secondary/50 p-2 -ml-2 rounded transition-colors"
              >
                {page.icon || "📄"}
              </button>
              {showIconPicker && (
                <div className="absolute top-full left-0 mt-1 p-2 bg-popover border border-border rounded-lg shadow-lg z-10 w-64">
                  <div className="grid grid-cols-10 gap-1">
                    {EMOJI_LIST.map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => updateIcon(emoji)}
                        className="p-1.5 text-xl hover:bg-secondary rounded transition-colors"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Title */}
            <input
              type="text"
              value={page.title}
              onChange={(e) => updateTitle(e.target.value)}
              placeholder="제목 없음"
              className="w-full text-4xl font-bold bg-transparent border-none outline-none placeholder:text-muted-foreground/50"
            />

            {/* Action Buttons */}
            <div className="flex items-center gap-3 mt-4 text-sm text-muted-foreground">
              <button className="flex items-center gap-1.5 hover:bg-secondary px-2 py-1 rounded transition-colors">
                <Smile className="w-4 h-4" />
                <span>아이콘 추가</span>
              </button>
              <button className="flex items-center gap-1.5 hover:bg-secondary px-2 py-1 rounded transition-colors">
                <ImageIcon className="w-4 h-4" />
                <span>커버 추가</span>
              </button>
              <button className="flex items-center gap-1.5 hover:bg-secondary px-2 py-1 rounded transition-colors">
                <MessageSquare className="w-4 h-4" />
                <span>댓글 추가</span>
              </button>
            </div>
          </div>

          {/* Blocks */}
          <div className="mt-8 space-y-1">
            {page.blocks.map((block, index) => (
              <div
                key={block.id}
                className="relative group"
                onMouseEnter={() => setHoveredBlockId(block.id)}
                onMouseLeave={() => setHoveredBlockId(null)}
              >
                {/* Block Actions */}
                <div
                  className={cn(
                    "absolute -left-10 top-1 flex items-center gap-0.5 transition-opacity",
                    hoveredBlockId === block.id ? "opacity-100" : "opacity-0"
                  )}
                >
                  <button
                    onClick={() => setShowBlockMenu(showBlockMenu === block.id ? null : block.id)}
                    className="p-1 hover:bg-secondary rounded transition-colors"
                  >
                    <Plus className="w-4 h-4 text-muted-foreground" />
                  </button>
                  <button className="p-1 hover:bg-secondary rounded cursor-grab transition-colors">
                    <GripVertical className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>

                {/* Block Menu */}
                {showBlockMenu === block.id && (
                  <div className="absolute left-0 top-full mt-1 p-1 bg-popover border border-border rounded-lg shadow-lg z-20 w-72">
                    <div className="text-xs text-muted-foreground px-2 py-1.5">기본 블록</div>
                    {BLOCK_MENU_ITEMS.map((item) => (
                      <button
                        key={item.type}
                        onClick={() => addBlock(block.id, item.type as Block["type"])}
                        className="w-full flex items-center gap-3 px-2 py-1.5 hover:bg-secondary rounded transition-colors"
                      >
                        <div className="w-10 h-10 flex items-center justify-center bg-secondary rounded border border-border">
                          <item.icon className="w-5 h-5 text-foreground" />
                        </div>
                        <div className="text-left">
                          <div className="text-sm text-foreground">{item.label}</div>
                          <div className="text-xs text-muted-foreground">{item.description}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Block Content */}
                <BlockContent
                  block={block}
                  onUpdate={(updates) => updateBlock(block.id, updates)}
                  onKeyDown={(e) => handleKeyDown(e, block.id)}
                />
              </div>
            ))}

            {/* Add Block Button */}
            <button
              onClick={() => addBlock()}
              className="w-full py-2 text-left text-muted-foreground hover:bg-secondary/50 rounded transition-colors pl-2"
            >
              <span className="opacity-0 group-hover:opacity-100">
                블록을 추가하려면 클릭하세요
              </span>
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}

function BlockContent({
  block,
  onUpdate,
  onKeyDown,
}: {
  block: Block
  onUpdate: (updates: Partial<Block>) => void
  onKeyDown: (e: React.KeyboardEvent) => void
}) {
  const inputRef = useRef<HTMLDivElement>(null)
  const lastBlockId = useRef<string | null>(null)

  // contentEditable + React 자식 텍스트는 입력마다 리렌더 시 DOM이 덮어써져 타이핑이 막힌다.
  // 블록 id가 바뀔 때만 서버/상태의 content로 DOM을 맞춘다(같은 id 구간은 onInput이 진실).
  useLayoutEffect(() => {
    if (block.type === "divider" || !inputRef.current) return
    if (lastBlockId.current !== block.id) {
      lastBlockId.current = block.id
      inputRef.current.textContent = block.content
    }
  }, [block.id, block.type, block.content])

  useEffect(() => {
    if (inputRef.current && block.content === "" && block.type !== "divider") {
      inputRef.current.focus()
    }
  }, [block.id, block.type])

  if (block.type === "divider") {
    return <hr className="my-4 border-border" />
  }

  const baseClass = "w-full bg-transparent outline-none placeholder:text-muted-foreground/50"
  
  const getBlockStyle = () => {
    switch (block.type) {
      case "heading1":
        return "text-3xl font-bold py-1"
      case "heading2":
        return "text-2xl font-semibold py-1"
      case "heading3":
        return "text-xl font-medium py-0.5"
      case "quote":
        return "pl-4 border-l-4 border-foreground/30 italic text-muted-foreground"
      default:
        return "py-0.5"
    }
  }

  const getPlaceholder = () => {
    switch (block.type) {
      case "heading1":
        return "제목 1"
      case "heading2":
        return "제목 2"
      case "heading3":
        return "제목 3"
      case "quote":
        return "인용문..."
      case "bulleted":
      case "numbered":
        return "목록"
      case "todo":
        return "할 일"
      default:
        return "명령어는 '/'를 입력하세요"
    }
  }

  const renderPrefix = () => {
    switch (block.type) {
      case "bulleted":
        return <span className="mr-2 text-foreground">•</span>
      case "numbered":
        return <span className="mr-2 text-foreground">1.</span>
      case "todo":
        return (
          <input
            type="checkbox"
            checked={block.checked || false}
            onChange={(e) => onUpdate({ checked: e.target.checked })}
            className="mr-2 w-4 h-4 rounded border-border"
          />
        )
      default:
        return null
    }
  }

  return (
    <div className={cn("flex items-start", getBlockStyle())}>
      {renderPrefix()}
      <div
        ref={inputRef}
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onUpdate({ content: e.currentTarget.textContent || "" })}
        onKeyDown={onKeyDown}
        className={cn(
          baseClass,
          "min-h-[1.5em]",
          block.checked && "line-through text-muted-foreground"
        )}
        data-placeholder={block.content === "" ? getPlaceholder() : ""}
      ></div>
    </div>
  )
}
