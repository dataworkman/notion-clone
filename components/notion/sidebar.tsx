"use client"

import { useState } from "react"
import {
  Search,
  Clock,
  Settings,
  ChevronDown,
  ChevronRight,
  Plus,
  MoreHorizontal,
  FileText,
  Trash2,
  Star,
  Users,
  Home,
  Inbox,
  Calendar,
  LogOut,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface Page {
  id: string
  title: string
  icon?: string
  isExpanded?: boolean
  children?: Page[]
}

interface SidebarProps {
  pages: Page[]
  selectedPageId: string | null
  onSelectPage: (id: string) => void
  onCreatePage: () => void
  onDeletePage: (id: string) => void
  onLogout?: () => void
}

export function Sidebar({
  pages,
  selectedPageId,
  onSelectPage,
  onCreatePage,
  onDeletePage,
  onLogout,
}: SidebarProps) {
  const [expandedSections, setExpandedSections] = useState({
    pages: true,
  })
  const [hoveredPageId, setHoveredPageId] = useState<string | null>(null)

  const toggleSection = (section: "pages") => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }))
  }

  return (
    <aside className="w-60 h-screen bg-sidebar flex flex-col border-r border-sidebar-border shrink-0">
      {/* Workspace Header */}
      <div className="p-3 flex items-center justify-between hover:bg-sidebar-accent cursor-pointer group">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center text-white text-xs font-medium">
            N
          </div>
          <span className="text-sm font-medium text-sidebar-foreground">
            내 워크스페이스
          </span>
          <ChevronDown className="w-3 h-3 text-muted-foreground" />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-2 py-1">
        <QuickAction icon={Search} label="검색" shortcut="⌘K" />
        <QuickAction icon={Home} label="홈" />
        <QuickAction icon={Inbox} label="받은 편지함" />
        <QuickAction icon={Clock} label="최근 페이지" />
        <QuickAction icon={Settings} label="설정" />
      </div>

      <div className="h-px bg-sidebar-border mx-3 my-2" />

      <div className="flex-1 overflow-y-auto px-2">
        <SectionHeader
          title="페이지"
          isExpanded={expandedSections.pages}
          onToggle={() => toggleSection("pages")}
          onAdd={onCreatePage}
        />
        {expandedSections.pages && (
          <div className="ml-1">
            {pages.map((page) => (
              <PageItem
                key={page.id}
                page={page}
                isSelected={selectedPageId === page.id}
                isHovered={hoveredPageId === page.id}
                onSelect={() => onSelectPage(page.id)}
                onHover={(hovered) =>
                  setHoveredPageId(hovered ? page.id : null)
                }
                onDelete={() => onDeletePage(page.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="p-2 border-t border-sidebar-border space-y-1">
        <button
          type="button"
          onClick={onCreatePage}
          className="w-full flex items-center gap-2 px-2 py-1.5 text-sm text-muted-foreground hover:bg-sidebar-accent rounded transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>새 페이지</span>
        </button>
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2 px-2 py-1.5 text-sm text-muted-foreground hover:bg-sidebar-accent rounded transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>로그아웃</span>
          </button>
        )}
      </div>
    </aside>
  )
}

function QuickAction({
  icon: Icon,
  label,
  shortcut,
}: {
  icon: React.ElementType
  label: string
  shortcut?: string
}) {
  return (
    <button className="w-full flex items-center justify-between px-2 py-1.5 text-sm text-muted-foreground hover:bg-sidebar-accent rounded transition-colors">
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4" />
        <span>{label}</span>
      </div>
      {shortcut && (
        <span className="text-xs text-muted-foreground/70">{shortcut}</span>
      )}
    </button>
  )
}

function SectionHeader({
  title,
  isExpanded,
  onToggle,
  onAdd,
}: {
  title: string
  isExpanded: boolean
  onToggle: () => void
  onAdd?: () => void
}) {
  return (
    <div className="flex items-center justify-between px-2 py-1.5 mt-2 group">
      <button
        type="button"
        onClick={onToggle}
        className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-sidebar-foreground"
      >
        {isExpanded ? (
          <ChevronDown className="w-3 h-3" />
        ) : (
          <ChevronRight className="w-3 h-3" />
        )}
        {title}
      </button>
      {onAdd && (
        <button
          type="button"
          onClick={onAdd}
          className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-sidebar-accent rounded transition-all"
        >
          <Plus className="w-3.5 h-3.5 text-muted-foreground" />
        </button>
      )}
    </div>
  )
}

function PageItem({
  page,
  isSelected,
  isHovered,
  onSelect,
  onHover,
  onDelete,
}: {
  page: Page
  isSelected: boolean
  isHovered: boolean
  onSelect: () => void
  onHover: (hovered: boolean) => void
  onDelete: () => void
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between px-2 py-1 rounded cursor-pointer group",
        isSelected ? "bg-sidebar-accent" : "hover:bg-sidebar-accent/50"
      )}
      onClick={onSelect}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
    >
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <span className="text-base shrink-0">{page.icon || "📄"}</span>
        <span className="text-sm text-sidebar-foreground truncate">
          {page.title || "제목 없음"}
        </span>
      </div>
      {isHovered && (
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onDelete()
            }}
            className="p-1 hover:bg-sidebar-border rounded transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
          <button type="button" className="p-1 hover:bg-sidebar-border rounded transition-colors">
            <MoreHorizontal className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        </div>
      )}
    </div>
  )
}
