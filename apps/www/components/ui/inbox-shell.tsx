/*! @license MIT | baseui-cn/inbox-shell | https://baseui-cn.com */
"use client"

import * as React from "react"
import {
  ArchiveIcon,
  ArrowLeftIcon,
  InboxIcon,
  MessageSquareIcon,
  SearchIcon,
  SendIcon,
  SettingsIcon,
  StarIcon,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export interface InboxShellFolder {
  id: string
  title: string
  icon: LucideIcon
  count?: number
}

export interface InboxShellItem {
  id: string
  from: string
  subject: string
  preview: string
  /** Formatted time, such as "9:42" or "Tue". */
  time: string
  unread?: boolean
  /** Folder the item is in. Items without one show in every folder. */
  folder?: string
}

const sampleFolders: InboxShellFolder[] = [
  { id: "inbox", title: "Inbox", icon: InboxIcon, count: 2 },
  { id: "starred", title: "Starred", icon: StarIcon },
  { id: "sent", title: "Sent", icon: SendIcon },
  { id: "archive", title: "Archive", icon: ArchiveIcon },
]

const sampleItems: InboxShellItem[] = [
  {
    id: "1",
    from: "Maya Chen",
    subject: "Invoice for November",
    preview: "The total looks higher than last month. Could you check the seat count?",
    time: "9:42",
    unread: true,
    folder: "inbox",
  },
  {
    id: "2",
    from: "Northwind Support",
    subject: "SSO is failing for two people",
    preview: "They get sent back to the sign-in page after approving the request.",
    time: "8:15",
    unread: true,
    folder: "inbox",
  },
  {
    id: "3",
    from: "Omar Reyes",
    subject: "Export to CSV",
    preview: "Thanks, that worked. The export now includes archived projects.",
    time: "Tue",
    folder: "inbox",
  },
  {
    id: "4",
    from: "Lena Fischer",
    subject: "Moving our workspace to the EU",
    preview: "What do we need to prepare before the migration window?",
    time: "Mon",
    folder: "inbox",
  },
  {
    id: "5",
    from: "Priya Nair",
    subject: "Contract renewal",
    preview: "Attached the signed copy. Talk again in the new year.",
    time: "Dec 18",
    folder: "starred",
  },
]

export interface InboxShellBlockProps {
  /** Icons in the rail. */
  folders?: InboxShellFolder[]
  items?: InboxShellItem[]
  /** The open folder. */
  activeFolder?: string
  onFolderChange?: (id: string) => void
  /** The open item. Pass `null` for none. */
  selectedId?: string | null
  /** The open item on first render when `selectedId` is not set. */
  defaultSelectedId?: string | null
  onSelect?: (id: string) => void
  /** On phones, start on the open item instead of the list. Set it on an item's own URL. */
  defaultDetailOpen?: boolean
  onSettings?: () => void
  /** Logo at the top of the rail, sized for a 32px square. */
  logo?: React.ReactNode
  /** Controls at the end of the item header, such as Reply or Archive. */
  actions?: React.ReactNode
  /** The open item. A function receives the selected item. */
  children?: React.ReactNode | ((item: InboxShellItem) => React.ReactNode)
  className?: string
}

const defaultLogo = (
  <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-xs/4 font-semibold text-primary-foreground">
    A
  </span>
)

function InboxShellBlock({
  folders = sampleFolders,
  items = sampleItems,
  activeFolder: activeFolderProp,
  onFolderChange,
  selectedId: selectedIdProp,
  defaultSelectedId = null,
  onSelect,
  defaultDetailOpen = false,
  onSettings,
  logo = defaultLogo,
  actions,
  children,
  className,
}: InboxShellBlockProps) {
  const [internalFolder, setInternalFolder] = React.useState(folders[0]?.id ?? "")
  const folderId = activeFolderProp ?? internalFolder
  const [internalId, setInternalId] = React.useState(defaultSelectedId)
  const selectedId = selectedIdProp === undefined ? internalId : selectedIdProp
  const [query, setQuery] = React.useState("")
  const [filter, setFilter] = React.useState("all")
  // Phones show one pane at a time. Wider screens ignore this.
  const [detailOpen, setDetailOpen] = React.useState(defaultDetailOpen)
  const backRef = React.useRef<HTMLButtonElement>(null)
  const listRef = React.useRef<HTMLUListElement>(null)

  const folder = folders.find((entry) => entry.id === folderId)
  const selected = items.find((item) => item.id === selectedId)
  const showDetail = detailOpen && selected !== undefined
  const search = query.trim().toLowerCase()
  const visible = items.filter(
    (item) =>
      (!item.folder || item.folder === folderId) &&
      (filter === "all" || item.unread) &&
      `${item.from} ${item.subject} ${item.preview}`.toLowerCase().includes(search)
  )

  // On phones the pane with focus is about to hide, so move focus to the other one.
  const swapPane = (open: boolean) => {
    setDetailOpen(open)
    requestAnimationFrame(() => {
      if (open) {
        if (backRef.current?.offsetParent) backRef.current.focus()
      } else {
        listRef.current?.querySelector<HTMLElement>("[aria-current=true]")?.focus()
      }
    })
  }

  return (
    // `open={false}` keeps the desktop sidebar as an icon rail. The drawer on phones shows labels.
    <SidebarProvider
      data-bcn="inbox-shell"
      open={false}
      keyboardShortcut={false}
      className={className}
    >
      <Sidebar collapsible="icon" mobileLabel="Folders">
        <SidebarHeader>{logo}</SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <InboxFolders
                folders={folders}
                activeId={folderId}
                onChange={(id) => {
                  setInternalFolder(id)
                  setDetailOpen(false)
                  onFolderChange?.(id)
                }}
              />
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Settings" aria-label="Settings" onClick={onSettings}>
                <SettingsIcon aria-hidden="true" />
                <span>Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <section
        aria-label={folder?.title ?? "Items"}
        className={cn(
          "flex w-full shrink-0 flex-col border-border md:w-64 md:border-r lg:w-80",
          showDetail && "max-md:hidden"
        )}
      >
        <header className="flex h-14 shrink-0 items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1 md:hidden" aria-label="Open folders" />
          <h1 className="min-w-0 flex-1 truncate text-base/6 font-semibold">{folder?.title}</h1>
          <ToggleGroup
            aria-label="Filter"
            size="sm"
            value={[filter]}
            onValueChange={([value]) => {
              if (value) setFilter(String(value))
            }}
          >
            <ToggleGroupItem value="all">All</ToggleGroupItem>
            <ToggleGroupItem value="unread">Unread</ToggleGroupItem>
          </ToggleGroup>
        </header>
        <div className="border-b border-border px-4 pt-1 pb-3">
          <InputGroup>
            <InputGroupAddon>
              <SearchIcon aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              size="sm"
              type="search"
              aria-label={`Search ${folder?.title ?? "items"}`}
              placeholder="Search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </InputGroup>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <ul ref={listRef} className="flex list-none flex-col p-0">
            {visible.map((item) => (
              <li key={item.id} className="border-b border-border">
                <button
                  type="button"
                  aria-current={item.id === selectedId ? "true" : undefined}
                  onClick={() => {
                    setInternalId(item.id)
                    onSelect?.(item.id)
                    swapPane(true)
                  }}
                  className={cn(
                    "group/row flex w-full cursor-pointer flex-col gap-0.5 border-0 bg-transparent px-4 py-3 text-left text-sm/5 text-foreground outline-none",
                    "transition-colors duration-100 motion-reduce:transition-none [@media(hover:hover)]:hover:bg-muted/60",
                    "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
                    "aria-[current=true]:bg-accent aria-[current=true]:text-accent-foreground"
                  )}
                >
                  <span className="flex w-full items-center gap-2">
                    <span className={cn("min-w-0 flex-1 truncate", item.unread && "font-semibold")}>
                      {item.from}
                    </span>
                    {item.unread ? (
                      <span className="size-2 shrink-0 rounded-full bg-primary">
                        <span className="sr-only">Unread</span>
                      </span>
                    ) : null}
                    <span className="shrink-0 text-xs/4 text-muted-foreground group-aria-[current=true]/row:text-current">
                      {item.time}
                    </span>
                  </span>
                  <span className={cn("w-full truncate", item.unread && "font-medium")}>
                    {item.subject}
                  </span>
                  <span className="line-clamp-2 w-full text-xs/4 text-muted-foreground group-aria-[current=true]/row:text-current">
                    {item.preview}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p role="status" className="p-4 text-sm/5 text-muted-foreground empty:hidden">
            {visible.length > 0
              ? null
              : search
                ? `Nothing matches “${query.trim()}”.`
                : filter === "unread"
                  ? "You're all caught up."
                  : "Nothing here yet."}
          </p>
        </div>
      </section>
      <main className={cn("flex min-w-0 flex-1 flex-col", !showDetail && "max-md:hidden")}>
        {selected ? (
          <>
            <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
              <Button
                ref={backRef}
                variant="ghost"
                size="icon-sm"
                aria-label={`Back to ${folder?.title ?? "list"}`}
                className="-ml-1 md:hidden"
                onClick={() => swapPane(false)}
              >
                <ArrowLeftIcon aria-hidden="true" />
              </Button>
              <h2 className="min-w-0 flex-1 truncate text-sm/5 font-semibold">
                {selected.subject}
              </h2>
              {actions}
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {typeof children === "function"
                ? children(selected)
                : (children ?? <InboxMessage item={selected} />)}
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center text-sm/5 text-muted-foreground">
            <MessageSquareIcon aria-hidden="true" className="size-6" />
            Select a conversation to read it here.
          </div>
        )}
      </main>
    </SidebarProvider>
  )
}

function InboxFolders({
  folders,
  activeId,
  onChange,
}: {
  folders: InboxShellFolder[]
  activeId: string
  onChange: (id: string) => void
}) {
  const { setOpenMobile } = useSidebar()

  return (
    <SidebarMenu data-bcn="inbox-shell">
      {folders.map((folder) => (
        <SidebarMenuItem key={folder.id}>
          <SidebarMenuButton
            tooltip={folder.title}
            isActive={folder.id === activeId}
            aria-current={folder.id === activeId ? "true" : undefined}
            aria-label={folder.count ? `${folder.title}, ${folder.count} unread` : folder.title}
            onClick={() => {
              setOpenMobile(false)
              onChange(folder.id)
            }}
          >
            <folder.icon aria-hidden="true" />
            <span>{folder.title}</span>
          </SidebarMenuButton>
          {folder.count ? (
            <>
              <SidebarMenuBadge aria-hidden="true">{folder.count}</SidebarMenuBadge>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1 right-1 hidden size-2 rounded-full bg-primary ring-2 ring-background group-data-[collapsible=icon]/sidebar:block"
              />
            </>
          ) : null}
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  )
}

function InboxMessage({ item }: { item: InboxShellItem }) {
  return (
    <article data-bcn="inbox-shell" className="flex flex-col gap-4 p-4 text-sm/6">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-medium">{item.from}</span>
        <span className="text-xs/4 text-muted-foreground">{item.time}</span>
      </div>
      <p>{item.preview}</p>
    </article>
  )
}

export { InboxShellBlock }
