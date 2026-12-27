/*! @license MIT | baseui-cn/editor-shell | https://baseui-cn.com */
"use client"

import * as React from "react"
import {
  ChevronRightIcon,
  DatabaseIcon,
  KeyRoundIcon,
  PanelLeftIcon,
  PanelRightIcon,
  SearchIcon,
  TableIcon,
  type LucideIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsiblePanel, CollapsiblePrimitive } from "@/components/ui/collapsible"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"

export interface EditorShellNode {
  id: string
  name: string
  icon?: LucideIcon
  /** Short text at the end of the row, such as a column type. */
  detail?: string
  /** A node with children opens and closes. One without is selected. */
  children?: EditorShellNode[]
}

const sampleTree: EditorShellNode[] = [
  {
    id: "public",
    name: "public",
    icon: DatabaseIcon,
    children: [
      {
        id: "customers",
        name: "customers",
        icon: TableIcon,
        children: [
          { id: "customers.id", name: "id", icon: KeyRoundIcon, detail: "uuid" },
          { id: "customers.email", name: "email", detail: "text" },
          { id: "customers.plan", name: "plan", detail: "text" },
        ],
      },
      {
        id: "orders",
        name: "orders",
        icon: TableIcon,
        children: [
          { id: "orders.id", name: "id", icon: KeyRoundIcon, detail: "uuid" },
          { id: "orders.customer_id", name: "customer_id", detail: "uuid" },
          { id: "orders.total", name: "total", detail: "numeric" },
          { id: "orders.created_at", name: "created_at", detail: "timestamp" },
        ],
      },
    ],
  },
  {
    id: "analytics",
    name: "analytics",
    icon: DatabaseIcon,
    children: [{ id: "analytics.daily_revenue", name: "daily_revenue", icon: TableIcon }],
  },
]

export interface EditorShellBlockProps {
  /** Files, layers or a schema, nested to any depth. */
  tree?: EditorShellNode[]
  /** The selected node. Pass `null` for none. */
  selectedId?: string | null
  /** The selected node on first render when `selectedId` is not set. */
  defaultSelectedId?: string | null
  onSelect?: (id: string) => void
  /** Ids of the branches that are open on first render. */
  defaultExpandedIds?: string[]
  /** Name of the left panel. */
  treeLabel?: string
  /** Name of the right panel. */
  inspectorLabel?: string
  /** Content of the right panel, usually settings for the selection. */
  inspector?: React.ReactNode
  /** Right panel state on first render. */
  defaultInspectorOpen?: boolean
  /** Document name in the toolbar. */
  title?: React.ReactNode
  /** Toolbar buttons, such as Run or Share. */
  actions?: React.ReactNode
  /** The canvas or editor. */
  children?: React.ReactNode
  className?: string
}

/** Keeps matching nodes, and the branches that lead to them. */
function filterTree(nodes: EditorShellNode[], search: string): EditorShellNode[] {
  if (!search) return nodes
  return nodes.flatMap((node) => {
    if (node.name.toLowerCase().includes(search)) return [node]
    const children = filterTree(node.children ?? [], search)
    return children.length > 0 ? [{ ...node, children }] : []
  })
}

function TreeNodes({
  nodes,
  selectedId,
  onSelect,
  expandedIds,
  onExpandedChange,
  searching,
}: {
  nodes: EditorShellNode[]
  selectedId: string | null
  onSelect: (id: string) => void
  expandedIds: ReadonlySet<string>
  onExpandedChange: (id: string, open: boolean) => void
  searching: boolean
}) {
  return nodes.map((node) => {
    const label = (
      <>
        {node.icon ? <node.icon aria-hidden="true" className="text-muted-foreground" /> : null}
        <span className="min-w-0 flex-1 truncate">{node.name}</span>
        {node.detail ? (
          <span className="shrink-0 font-mono text-[0.6875rem]/4 text-muted-foreground">
            {node.detail}
          </span>
        ) : null}
      </>
    )

    if (!node.children) {
      const selected = node.id === selectedId
      return (
        <SidebarMenuItem key={node.id}>
          <SidebarMenuButton
            size="sm"
            isActive={selected}
            aria-pressed={selected}
            className="pl-6"
            onClick={() => onSelect(node.id)}
          >
            {label}
          </SidebarMenuButton>
        </SidebarMenuItem>
      )
    }

    return (
      <Collapsible
        key={node.id}
        // Every match is visible while searching.
        open={searching || expandedIds.has(node.id)}
        onOpenChange={(open) => onExpandedChange(node.id, open)}
        disabled={searching}
        render={<SidebarMenuItem />}
      >
        <CollapsiblePrimitive.Trigger
          render={<SidebarMenuButton size="sm" className="group/branch gap-1.5 pl-1.5" />}
        >
          <ChevronRightIcon
            aria-hidden="true"
            className="size-3.5! text-muted-foreground transition-transform duration-160 group-data-panel-open/branch:rotate-90 motion-reduce:transition-none"
          />
          {label}
        </CollapsiblePrimitive.Trigger>
        <CollapsiblePanel>
          <SidebarMenuSub className="mr-0 ml-3 pr-0 pl-1.5">
            <TreeNodes
              nodes={node.children}
              selectedId={selectedId}
              onSelect={onSelect}
              expandedIds={expandedIds}
              onExpandedChange={onExpandedChange}
              searching={searching}
            />
          </SidebarMenuSub>
        </CollapsiblePanel>
      </Collapsible>
    )
  })
}

const panelWidth = { "--sidebar-width": "15rem" } as React.CSSProperties

function EditorShellBlock({
  tree = sampleTree,
  selectedId: selectedIdProp,
  defaultSelectedId = null,
  onSelect,
  defaultExpandedIds,
  treeLabel = "Explorer",
  inspectorLabel = "Inspector",
  inspector,
  defaultInspectorOpen = true,
  title = "Untitled",
  actions,
  children,
  className,
}: EditorShellBlockProps) {
  const [internalId, setInternalId] = React.useState(defaultSelectedId)
  const selectedId = selectedIdProp === undefined ? internalId : selectedIdProp
  const [expandedIds, setExpandedIds] = React.useState<ReadonlySet<string>>(
    () => new Set(defaultExpandedIds ?? tree.slice(0, 1).map((node) => node.id))
  )
  const [query, setQuery] = React.useState("")
  const search = query.trim().toLowerCase()
  const visible = filterTree(tree, search)

  return (
    <SidebarProvider data-bcn="editor-shell" style={panelWidth} className={className}>
      <Sidebar mobileLabel={treeLabel}>
        <SidebarHeader>
          <h2 className="flex h-8 items-center px-2 text-sm/5 font-semibold">{treeLabel}</h2>
          <InputGroup>
            <InputGroupAddon>
              <SearchIcon aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              size="sm"
              type="search"
              aria-label={`Filter ${treeLabel}`}
              placeholder="Filter"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </InputGroup>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <TreeNodes
                  nodes={visible}
                  selectedId={selectedId}
                  onSelect={(id) => {
                    setInternalId(id)
                    onSelect?.(id)
                  }}
                  expandedIds={expandedIds}
                  onExpandedChange={(id, open) =>
                    setExpandedIds((current) => {
                      const next = new Set(current)
                      if (open) next.add(id)
                      else next.delete(id)
                      return next
                    })
                  }
                  searching={search !== ""}
                />
              </SidebarMenu>
              <p role="status" className="p-2 text-sm/5 text-muted-foreground empty:hidden">
                {visible.length > 0
                  ? null
                  : search
                    ? `Nothing matches “${query.trim()}”.`
                    : "Nothing here yet."}
              </p>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <EditorMain
        title={title}
        actions={actions}
        treeLabel={treeLabel}
        inspector={inspector}
        inspectorLabel={inspectorLabel}
        defaultInspectorOpen={defaultInspectorOpen}
      >
        {children}
      </EditorMain>
    </SidebarProvider>
  )
}

function EditorMain({
  title,
  actions,
  treeLabel,
  inspector,
  inspectorLabel,
  defaultInspectorOpen,
  children,
}: Required<Pick<EditorShellBlockProps, "treeLabel" | "inspectorLabel" | "defaultInspectorOpen">> &
  Pick<EditorShellBlockProps, "title" | "actions" | "inspector" | "children">) {
  // Read before the inner provider, so this is the left panel.
  const left = useSidebar()

  return (
    // The right panel has its own provider, so each side opens on its own.
    <SidebarProvider
      data-bcn="editor-shell"
      defaultOpen={defaultInspectorOpen}
      keyboardShortcut="i"
      style={panelWidth}
      className="h-full min-w-0 flex-1"
    >
      <SidebarInset className="overflow-hidden">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Toggle ${treeLabel}`}
            aria-expanded={left.isMobile ? left.openMobile : left.open}
            className="text-muted-foreground"
            onClick={left.toggleSidebar}
          >
            <PanelLeftIcon aria-hidden="true" />
          </Button>
          <h1 className="min-w-0 flex-1 truncate text-sm/5 font-medium">{title}</h1>
          {actions}
          <SidebarTrigger aria-label={`Toggle ${inspectorLabel}`}>
            <PanelRightIcon aria-hidden="true" />
          </SidebarTrigger>
        </header>
        <div className="flex min-h-0 flex-1 flex-col overflow-auto">
          {children ?? (
            <div className="m-4 flex-1 rounded-xl border border-dashed border-border bg-muted/40" />
          )}
        </div>
      </SidebarInset>
      <Sidebar side="right" mobileLabel={inspectorLabel}>
        <SidebarHeader>
          <h2 className="flex h-8 items-center px-2 text-sm/5 font-semibold">{inspectorLabel}</h2>
        </SidebarHeader>
        <SidebarContent className="px-4 pb-4">
          {inspector ?? (
            <p className="text-sm/5 text-muted-foreground">Select something to edit it here.</p>
          )}
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  )
}

export { EditorShellBlock }
