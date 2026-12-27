/*! @license MIT | baseui-cn/chat-shell | https://baseui-cn.com */
"use client"

import * as React from "react"
import {
  ChevronsUpDownIcon,
  LogOutIcon,
  MoreHorizontalIcon,
  PencilIcon,
  PinIcon,
  PinOffIcon,
  SearchIcon,
  SettingsIcon,
  SquarePenIcon,
  Trash2Icon,
} from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"

export interface ChatShellChat {
  id: string
  title: string
  /** Heading the chat is listed under, such as "Today". Groups keep the order of the array. */
  group: string
  pinned?: boolean
}

export interface ChatShellUser {
  name: string
  detail?: string
  initials: string
}

const sampleChats: ChatShellChat[] = [
  { id: "launch-plan", title: "Launch plan for the March release", group: "Today", pinned: true },
  { id: "pricing-copy", title: "Rewrite the pricing page copy", group: "Today" },
  { id: "sql-retention", title: "SQL for weekly retention by plan", group: "Today" },
  {
    id: "support-themes",
    title: "Themes in last week's support tickets",
    group: "Previous 7 days",
  },
  { id: "interview-guide", title: "Interview guide for design partners", group: "Previous 7 days" },
  {
    id: "webhook-retries",
    title: "How should webhook retries back off?",
    group: "Previous 7 days",
  },
  { id: "offsite", title: "Two-day offsite agenda", group: "Previous 30 days" },
  { id: "contract", title: "Summarize the vendor contract", group: "Previous 30 days" },
]

const sampleUser: ChatShellUser = { name: "Ada Park", detail: "Pro plan", initials: "AP" }

export interface ChatShellBlockProps {
  /** Chat history, newest first. Leave it out to try the block with sample data. */
  chats?: ChatShellChat[]
  /** The open chat. Pass `null` for a new chat. */
  activeChatId?: string | null
  /** The open chat on first render when `activeChatId` is not set. */
  defaultActiveChatId?: string | null
  /** Link for a chat. */
  getChatHref?: (id: string) => string
  onSelectChat?: (id: string) => void
  onNewChat?: () => void
  onRenameChat?: (id: string, title: string) => void
  onPinChat?: (id: string, pinned: boolean) => void
  onDeleteChat?: (id: string) => void
  onSettings?: () => void
  onLogOut?: () => void
  user?: ChatShellUser
  /** Product name at the top of the sidebar. */
  brand?: React.ReactNode
  /** Controls at the end of the page header, such as a model picker or Share button. */
  actions?: React.ReactNode
  /** The conversation and its prompt input. */
  children?: React.ReactNode
  className?: string
}

function groupChats(chats: ChatShellChat[]) {
  const groups = new Map<string, ChatShellChat[]>()
  const pinned = chats.filter((chat) => chat.pinned)
  if (pinned.length > 0) groups.set("Pinned", pinned)
  for (const chat of chats) {
    if (chat.pinned) continue
    groups.set(chat.group, [...(groups.get(chat.group) ?? []), chat])
  }
  return [...groups]
}

function ChatRow({
  chat,
  href,
  active,
  onSelect,
  onRename,
  onPin,
  onDelete,
}: {
  chat: ChatShellChat
  href: string
  active: boolean
  onSelect: () => void
  onRename: () => void
  onPin: () => void
  onDelete: () => void
}) {
  return (
    <SidebarMenuItem data-bcn="chat-shell">
      <SidebarMenuButton
        isActive={active}
        render={
          <a
            href={href}
            aria-current={active ? "page" : undefined}
            onClick={(event) => {
              // Cmd, Ctrl and Shift clicks still open a new tab or window.
              if (event.metaKey || event.ctrlKey || event.shiftKey) return
              event.preventDefault()
              onSelect()
            }}
          />
        }
      >
        <span>{chat.title}</span>
      </SidebarMenuButton>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <SidebarMenuAction showOnHover aria-label={`Options for ${chat.title}`}>
              <MoreHorizontalIcon aria-hidden="true" />
            </SidebarMenuAction>
          }
        />
        <DropdownMenuContent className="w-40" align="start">
          <DropdownMenuItem onClick={onPin}>
            {chat.pinned ? <PinOffIcon aria-hidden="true" /> : <PinIcon aria-hidden="true" />}
            {chat.pinned ? "Unpin" : "Pin"}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onRename}>
            <PencilIcon aria-hidden="true" />
            Rename
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={onDelete}>
            <Trash2Icon aria-hidden="true" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  )
}

function NewChatButton({ onNewChat }: { onNewChat: () => void }) {
  const { setOpenMobile } = useSidebar()

  return (
    <SidebarMenu data-bcn="chat-shell">
      <SidebarMenuItem>
        <SidebarMenuButton
          onClick={() => {
            setOpenMobile(false)
            onNewChat()
          }}
        >
          <SquarePenIcon aria-hidden="true" />
          <span>New chat</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

function RenameDialog({
  chat,
  onClose,
  onRename,
}: {
  chat: ChatShellChat | null
  onClose: () => void
  onRename: (id: string, title: string) => void
}) {
  // Keeps the title on screen while the dialog animates out.
  const [shown, setShown] = React.useState(chat)
  if (chat && chat !== shown) setShown(chat)
  const inputId = React.useId()

  return (
    <Dialog data-bcn="chat-shell" open={chat !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent size="sm">
        <form
          className="contents"
          onSubmit={(event) => {
            event.preventDefault()
            const title = String(new FormData(event.currentTarget).get("title")).trim()
            if (chat && title) onRename(chat.id, title)
            onClose()
          }}
        >
          <DialogHeader>
            <DialogTitle>Rename chat</DialogTitle>
          </DialogHeader>
          <DialogBody className="py-1">
            <label htmlFor={inputId} className="sr-only">
              Chat title
            </label>
            <Input
              key={shown?.id}
              id={inputId}
              name="title"
              required
              autoComplete="off"
              defaultValue={shown?.title}
              onFocus={(event) => event.currentTarget.select()}
            />
          </DialogBody>
          <DialogFooter>
            <DialogClose render={<Button variant="outline">Cancel</Button>} />
            <Button type="submit">Rename</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeleteDialog({
  chat,
  onClose,
  onDelete,
}: {
  chat: ChatShellChat | null
  onClose: () => void
  onDelete: (id: string) => void
}) {
  const [shown, setShown] = React.useState(chat)
  if (chat && chat !== shown) setShown(chat)

  return (
    <AlertDialog
      data-bcn="chat-shell"
      open={chat !== null}
      onOpenChange={(open) => !open && onClose()}
    >
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this chat?</AlertDialogTitle>
          <AlertDialogDescription>
            “{shown?.title}” and its messages will be removed. You can&apos;t undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              if (chat) onDelete(chat.id)
              onClose()
            }}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function ChatShellBlock({
  chats: chatsProp,
  activeChatId: activeChatIdProp,
  defaultActiveChatId,
  getChatHref = (id) => `/chat/${id}`,
  onSelectChat,
  onNewChat,
  onRenameChat,
  onPinChat,
  onDeleteChat,
  onSettings,
  onLogOut,
  user = sampleUser,
  brand = "Acme AI",
  actions,
  children,
  className,
}: ChatShellBlockProps) {
  // Local copy of the sample data, so the block works before it is connected.
  const [localChats, setLocalChats] = React.useState(sampleChats)
  const chats = chatsProp ?? localChats
  const [internalId, setInternalId] = React.useState<string | null>(
    defaultActiveChatId === undefined ? (chats[0]?.id ?? null) : defaultActiveChatId
  )
  const activeId = activeChatIdProp === undefined ? internalId : activeChatIdProp
  const [query, setQuery] = React.useState("")
  const [renaming, setRenaming] = React.useState<ChatShellChat | null>(null)
  const [deleting, setDeleting] = React.useState<ChatShellChat | null>(null)

  const activeChat = chats.find((chat) => chat.id === activeId)
  const search = query.trim().toLowerCase()
  const groups = groupChats(chats.filter((chat) => chat.title.toLowerCase().includes(search)))

  const updateLocal = (id: string, change: Partial<ChatShellChat>) =>
    setLocalChats((current) =>
      current.map((chat) => (chat.id === id ? { ...chat, ...change } : chat))
    )

  const startNewChat = () => {
    setInternalId(null)
    onNewChat?.()
  }

  return (
    <SidebarProvider data-bcn="chat-shell" className={className}>
      <Sidebar mobileLabel="Chats">
        <SidebarHeader>
          <div className="flex h-8 items-center px-2 text-sm/5 font-semibold">{brand}</div>
          <NewChatButton onNewChat={startNewChat} />
          <InputGroup>
            <InputGroupAddon>
              <SearchIcon aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              size="sm"
              type="search"
              aria-label="Search chats"
              placeholder="Search chats"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </InputGroup>
        </SidebarHeader>
        <SidebarContent>
          <nav aria-label="Chat history">
            {groups.map(([label, items]) => (
              <SidebarGroup key={label}>
                <SidebarGroupLabel>{label}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {items.map((chat) => (
                      <ChatRow
                        key={chat.id}
                        chat={chat}
                        href={getChatHref(chat.id)}
                        active={chat.id === activeId}
                        onSelect={() => {
                          setInternalId(chat.id)
                          onSelectChat?.(chat.id)
                        }}
                        onRename={() => setRenaming(chat)}
                        onPin={() => {
                          updateLocal(chat.id, { pinned: !chat.pinned })
                          onPinChat?.(chat.id, !chat.pinned)
                        }}
                        onDelete={() => setDeleting(chat)}
                      />
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </nav>
          <p role="status" className="px-4 text-sm/5 text-muted-foreground empty:hidden">
            {groups.length > 0
              ? null
              : search
                ? `No chats match “${query.trim()}”.`
                : "No chats yet."}
          </p>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <SidebarMenuButton size="lg">
                      <Avatar size="sm" className="shrink-0">
                        <AvatarFallback>{user.initials}</AvatarFallback>
                      </Avatar>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate font-medium">{user.name}</span>
                        {user.detail ? (
                          <span className="truncate text-xs/4 text-muted-foreground">
                            {user.detail}
                          </span>
                        ) : null}
                      </span>
                      <ChevronsUpDownIcon
                        aria-hidden="true"
                        className="ml-auto text-muted-foreground"
                      />
                    </SidebarMenuButton>
                  }
                />
                <DropdownMenuContent className="w-56" side="top" align="start">
                  <DropdownMenuItem onClick={onSettings}>
                    <SettingsIcon aria-hidden="true" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onLogOut}>
                    <LogOutIcon aria-hidden="true" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 bg-background px-4">
          <SidebarTrigger className="-ml-1" />
          <h1 className="min-w-0 flex-1 truncate text-sm/5 font-medium">
            {activeChat?.title ?? "New chat"}
          </h1>
          {actions}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="New chat"
            className="text-muted-foreground"
            onClick={startNewChat}
          >
            <SquarePenIcon aria-hidden="true" />
          </Button>
        </header>
        <div className="flex min-h-0 flex-1 flex-col">{children ?? <ChatShellPlaceholder />}</div>
      </SidebarInset>
      <RenameDialog
        chat={renaming}
        onClose={() => setRenaming(null)}
        onRename={(id, title) => {
          updateLocal(id, { title })
          onRenameChat?.(id, title)
        }}
      />
      <DeleteDialog
        chat={deleting}
        onClose={() => setDeleting(null)}
        onDelete={(id) => {
          setLocalChats((current) => current.filter((chat) => chat.id !== id))
          if (id === activeId) setInternalId(null)
          onDeleteChat?.(id)
        }}
      />
    </SidebarProvider>
  )
}

function ChatShellPlaceholder() {
  return (
    <div
      data-bcn="chat-shell"
      data-slot="chat-shell-placeholder"
      className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 p-4"
    >
      <div className="ml-auto h-12 w-2/3 rounded-xl bg-muted/60" />
      <div className="min-h-40 flex-1 rounded-xl border border-dashed border-border" />
      <div className="h-24 rounded-xl border border-border bg-card" />
    </div>
  )
}

export { ChatShellBlock }
