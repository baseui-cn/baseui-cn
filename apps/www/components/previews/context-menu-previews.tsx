"use client"

import * as React from "react"
import {
  CopyIcon,
  FileTextIcon,
  FolderIcon,
  ImageIcon,
  PencilIcon,
  ScissorsIcon,
  ShareIcon,
  StarIcon,
  Trash2Icon,
} from "lucide-react"

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { cn } from "@/lib/utils"

function TriggerArea({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <ContextMenuTrigger
      className={cn(
        "flex h-40 w-full max-w-xs items-center justify-center rounded-xl border border-dashed border-border bg-muted/40 px-4 text-center text-sm text-muted-foreground data-[popup-open]:border-ring",
        className
      )}
    >
      {children ?? (
        <>
          <span className="pointer-coarse:hidden">Right click here</span>
          <span className="hidden pointer-coarse:inline">Long press here</span>
        </>
      )}
    </ContextMenuTrigger>
  )
}

function ContextMenuPreview() {
  const [showBookmarks, setShowBookmarks] = React.useState(true)
  const [showUrls, setShowUrls] = React.useState(false)
  const [person, setPerson] = React.useState("alex")

  return (
    <ContextMenu>
      <TriggerArea />
      <ContextMenuContent className="w-56">
        <ContextMenuGroup>
          <ContextMenuItem>
            Back <ContextMenuShortcut>⌘[</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem disabled>
            Forward <ContextMenuShortcut>⌘]</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>
            Reload <ContextMenuShortcut>⌘R</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger>More tools</ContextMenuSubTrigger>
            <ContextMenuSubContent className="w-44">
              <ContextMenuGroup>
                <ContextMenuItem>Save page…</ContextMenuItem>
                <ContextMenuItem>Create shortcut…</ContextMenuItem>
                <ContextMenuItem>Name window…</ContextMenuItem>
              </ContextMenuGroup>
              <ContextMenuSeparator />
              <ContextMenuGroup>
                <ContextMenuItem>Developer tools</ContextMenuItem>
              </ContextMenuGroup>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuCheckboxItem checked={showBookmarks} onCheckedChange={setShowBookmarks}>
            Show bookmarks
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem checked={showUrls} onCheckedChange={setShowUrls}>
            Show full URLs
          </ContextMenuCheckboxItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuLabel>People</ContextMenuLabel>
          <ContextMenuRadioGroup value={person} onValueChange={setPerson}>
            <ContextMenuRadioItem value="alex">Alex Rivera</ContextMenuRadioItem>
            <ContextMenuRadioItem value="sam">Sam Lee</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}

function ContextMenuBasicPreview() {
  return (
    <ContextMenu>
      <TriggerArea />
      <ContextMenuContent>
        <ContextMenuGroup>
          <ContextMenuItem>Open</ContextMenuItem>
          <ContextMenuItem>Rename</ContextMenuItem>
          <ContextMenuItem>Duplicate</ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}

function ContextMenuIconsPreview() {
  return (
    <ContextMenu>
      <TriggerArea />
      <ContextMenuContent className="w-52">
        <ContextMenuGroup>
          <ContextMenuItem>
            <ScissorsIcon />
            Cut <ContextMenuShortcut>⌘X</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>
            <CopyIcon />
            Copy <ContextMenuShortcut>⌘C</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>
            <PencilIcon />
            Rename <ContextMenuShortcut>F2</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuItem variant="destructive">
            <Trash2Icon />
            Delete <ContextMenuShortcut>⌫</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}

function ContextMenuCheckboxesPreview() {
  const [grid, setGrid] = React.useState(true)
  const [rulers, setRulers] = React.useState(false)
  const [snap, setSnap] = React.useState(true)

  return (
    <ContextMenu>
      <TriggerArea />
      <ContextMenuContent className="w-52">
        <ContextMenuGroup>
          <ContextMenuLabel>Canvas</ContextMenuLabel>
          <ContextMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
            Show grid
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem checked={rulers} onCheckedChange={setRulers}>
            Show rulers
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem checked={snap} onCheckedChange={setSnap}>
            Snap to grid
          </ContextMenuCheckboxItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}

function ContextMenuRadioGroupPreview() {
  const [sort, setSort] = React.useState("name")

  return (
    <ContextMenu>
      <TriggerArea />
      <ContextMenuContent className="w-48">
        <ContextMenuGroup>
          <ContextMenuLabel>Sort by</ContextMenuLabel>
          <ContextMenuRadioGroup value={sort} onValueChange={setSort}>
            <ContextMenuRadioItem value="name">Name</ContextMenuRadioItem>
            <ContextMenuRadioItem value="modified">Date modified</ContextMenuRadioItem>
            <ContextMenuRadioItem value="size">Size</ContextMenuRadioItem>
            <ContextMenuRadioItem value="kind">Kind</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}

function ContextMenuSubmenuPreview() {
  return (
    <ContextMenu>
      <TriggerArea />
      <ContextMenuContent className="w-48">
        <ContextMenuGroup>
          <ContextMenuItem>New file</ContextMenuItem>
          <ContextMenuItem>New folder</ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <ShareIcon />
              Share
            </ContextMenuSubTrigger>
            <ContextMenuSubContent className="w-40">
              <ContextMenuGroup>
                <ContextMenuItem>Copy link</ContextMenuItem>
                <ContextMenuItem>Email</ContextMenuItem>
                <ContextMenuItem>Messages</ContextMenuItem>
              </ContextMenuGroup>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}

const files = [
  { name: "Brand assets", kind: "Folder", icon: FolderIcon },
  { name: "Q4 report.pdf", kind: "PDF", icon: FileTextIcon },
  { name: "Hero shot.png", kind: "Image", icon: ImageIcon },
]

function ContextMenuFileListPreview() {
  const [starred, setStarred] = React.useState<Record<string, boolean>>({ "Q4 report.pdf": true })

  return (
    <div className="w-full max-w-sm divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {files.map((file) => {
        const Icon = file.icon
        const isStarred = Boolean(starred[file.name])
        return (
          <ContextMenu key={file.name}>
            <ContextMenuTrigger className="flex items-center gap-3 px-4 py-3 text-sm outline-none data-[popup-open]:bg-muted">
              <Icon className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate font-medium">{file.name}</span>
              {isStarred && <StarIcon className="size-3.5 fill-current text-muted-foreground" />}
              <span className="text-xs text-muted-foreground">{file.kind}</span>
            </ContextMenuTrigger>
            <ContextMenuContent className="w-48">
              <ContextMenuGroup>
                <ContextMenuLabel className="truncate">{file.name}</ContextMenuLabel>
                <ContextMenuItem>Open</ContextMenuItem>
                <ContextMenuItem>
                  Rename <ContextMenuShortcut>F2</ContextMenuShortcut>
                </ContextMenuItem>
                <ContextMenuCheckboxItem
                  checked={isStarred}
                  onCheckedChange={(checked) =>
                    setStarred((current) => ({ ...current, [file.name]: checked }))
                  }
                >
                  Starred
                </ContextMenuCheckboxItem>
              </ContextMenuGroup>
              <ContextMenuSeparator />
              <ContextMenuGroup>
                <ContextMenuItem variant="destructive">Move to trash</ContextMenuItem>
              </ContextMenuGroup>
            </ContextMenuContent>
          </ContextMenu>
        )
      })}
    </div>
  )
}

export const contextMenuPreviewMap: Record<string, React.ComponentType> = {
  "context-menu": ContextMenuPreview,
  "context-menu-demo": ContextMenuPreview,
  "context-menu-basic": ContextMenuBasicPreview,
  "context-menu-icons": ContextMenuIconsPreview,
  "context-menu-checkboxes": ContextMenuCheckboxesPreview,
  "context-menu-radio-group": ContextMenuRadioGroupPreview,
  "context-menu-submenu": ContextMenuSubmenuPreview,
  "context-menu-file-list": ContextMenuFileListPreview,
}
