/*! @license MIT | baseui-cn/app-shell | https://baseui-cn.com */
"use client"

import * as React from "react"
import {
  BellIcon,
  CalendarIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  CreditCardIcon,
  FolderIcon,
  InboxIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  PlusIcon,
  SettingsIcon,
  UserIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Collapsible, CollapsiblePanel, CollapsiblePrimitive } from "@/components/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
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
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"

interface NavItem {
  title: string
  href: string
  icon: LucideIcon
  badge?: string
  items?: { title: string; href: string }[]
}

// Replace these with your app's routes.
const workspaces = [
  { name: "Acme Inc", plan: "Pro" },
  { name: "Acme Labs", plan: "Free" },
]

const mainNav: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboardIcon },
  { title: "Inbox", href: "/inbox", icon: InboxIcon, badge: "12" },
  {
    title: "Projects",
    href: "/projects",
    icon: FolderIcon,
    items: [
      { title: "All projects", href: "/projects" },
      { title: "Shared with me", href: "/projects/shared" },
      { title: "Archived", href: "/projects/archived" },
    ],
  },
  { title: "Calendar", href: "/calendar", icon: CalendarIcon },
]

const workspaceNav: NavItem[] = [
  { title: "Members", href: "/members", icon: UsersIcon },
  { title: "Billing", href: "/billing", icon: CreditCardIcon },
  { title: "Settings", href: "/settings", icon: SettingsIcon },
]

const user = { name: "Ada Park", email: "ada@acme.com", initials: "AP" }

function findTitle(href: string) {
  for (const item of [...mainNav, ...workspaceNav]) {
    if (item.href === href) return item.title
    const child = item.items?.find((sub) => sub.href === href)
    if (child) return child.title
  }
  return "Dashboard"
}

function WorkspaceSwitcher() {
  const [active, setActive] = React.useState(workspaces[0])

  return (
    <SidebarMenu data-bcn="app-shell">
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton size="lg" tooltip={active.name}>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs/4 font-semibold text-primary-foreground">
                  {active.name.slice(0, 1)}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">{active.name}</span>
                  <span className="truncate text-xs/4 text-muted-foreground">{active.plan}</span>
                </span>
                <ChevronsUpDownIcon aria-hidden="true" className="ml-auto text-muted-foreground" />
              </SidebarMenuButton>
            }
          />
          <DropdownMenuContent className="w-56" align="start">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
              {workspaces.map((workspace) => (
                <DropdownMenuItem key={workspace.name} onClick={() => setActive(workspace)}>
                  {workspace.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <PlusIcon aria-hidden="true" />
              Create workspace
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

function NavGroup({
  label,
  items,
  activeHref,
  onNavigate,
}: {
  label: string
  items: NavItem[]
  activeHref: string
  onNavigate: (event: React.MouseEvent<HTMLAnchorElement>, href: string) => void
}) {
  const { state, isMobile, setOpen } = useSidebar()

  return (
    <SidebarGroup data-bcn="app-shell">
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) =>
            item.items ? (
              <Collapsible
                key={item.title}
                defaultOpen={item.items.some((sub) => sub.href === activeHref)}
                render={<SidebarMenuItem />}
              >
                <CollapsiblePrimitive.Trigger
                  render={
                    <SidebarMenuButton
                      tooltip={item.title}
                      className="group/collapsible"
                      onClick={() => {
                        // On the icon rail, expand the sidebar so the sub-pages are visible.
                        if (!isMobile && state === "collapsed") setOpen(true)
                      }}
                    />
                  }
                >
                  <item.icon aria-hidden="true" />
                  <span>{item.title}</span>
                  <ChevronRightIcon
                    aria-hidden="true"
                    className="ml-auto text-muted-foreground transition-transform duration-160 group-data-panel-open/collapsible:rotate-90 motion-reduce:transition-none"
                  />
                </CollapsiblePrimitive.Trigger>
                <CollapsiblePanel>
                  <SidebarMenuSub>
                    {item.items.map((sub) => (
                      <SidebarMenuSubItem key={sub.href}>
                        <SidebarMenuSubButton
                          href={sub.href}
                          isActive={sub.href === activeHref}
                          aria-current={sub.href === activeHref ? "page" : undefined}
                          onClick={(event) => onNavigate(event, sub.href)}
                        >
                          <span>{sub.title}</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsiblePanel>
              </Collapsible>
            ) : (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  tooltip={item.title}
                  isActive={item.href === activeHref}
                  render={
                    <a
                      href={item.href}
                      aria-current={item.href === activeHref ? "page" : undefined}
                      onClick={(event) => onNavigate(event, item.href)}
                    />
                  }
                >
                  <item.icon aria-hidden="true" />
                  <span>{item.title}</span>
                </SidebarMenuButton>
                {item.badge ? (
                  <SidebarMenuBadge>
                    {item.badge}
                    <span className="sr-only"> unread</span>
                  </SidebarMenuBadge>
                ) : null}
              </SidebarMenuItem>
            )
          )}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

function UserMenu() {
  return (
    <SidebarMenu data-bcn="app-shell">
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton size="lg" tooltip={user.name}>
                <Avatar size="sm" className="shrink-0">
                  <AvatarFallback>{user.initials}</AvatarFallback>
                </Avatar>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="truncate text-xs/4 text-muted-foreground">{user.email}</span>
                </span>
                <ChevronsUpDownIcon aria-hidden="true" className="ml-auto text-muted-foreground" />
              </SidebarMenuButton>
            }
          />
          <DropdownMenuContent className="w-56" side="top" align="start">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
              <DropdownMenuItem>
                <UserIcon aria-hidden="true" />
                Account
              </DropdownMenuItem>
              <DropdownMenuItem>
                <BellIcon aria-hidden="true" />
                Notifications
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <LogOutIcon aria-hidden="true" />
              Log out
              <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

export interface AppShellBlockProps {
  /** Page content rendered beside the sidebar. */
  children?: React.ReactNode
  /** Current route. Pass your router's pathname to keep the sidebar in step with it. */
  activeHref?: string
  /** Route marked as current on first render when `activeHref` is not set. */
  defaultActiveHref?: string
  /** Called when a sidebar link is chosen. Pass your router's navigate function. */
  onNavigate?: (href: string) => void
  /** How the sidebar collapses on desktop. */
  collapsible?: "offcanvas" | "icon"
  /** Desktop look of the sidebar: flush, a raised card, or flat behind a raised page. */
  variant?: "sidebar" | "floating" | "inset"
  /** Initial desktop state. */
  defaultOpen?: boolean
  className?: string
}

function AppShellBlock({
  children,
  activeHref: activeHrefProp,
  defaultActiveHref = "/dashboard",
  onNavigate,
  collapsible = "icon",
  variant = "sidebar",
  defaultOpen = true,
  className,
}: AppShellBlockProps) {
  const [internalHref, setInternalHref] = React.useState(defaultActiveHref)
  const activeHref = activeHrefProp ?? internalHref

  const handleNavigate = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    // Cmd, Ctrl and Shift clicks still open a new tab or window.
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    setInternalHref(href)
    onNavigate?.(href)
  }

  return (
    <SidebarProvider data-bcn="app-shell" defaultOpen={defaultOpen} className={className}>
      <Sidebar collapsible={collapsible} variant={variant}>
        <SidebarHeader>
          <WorkspaceSwitcher />
        </SidebarHeader>
        <SidebarContent>
          <NavGroup
            label="Platform"
            items={mainNav}
            activeHref={activeHref}
            onNavigate={handleNavigate}
          />
          <NavGroup
            label="Workspace"
            items={workspaceNav}
            activeHref={activeHref}
            onNavigate={handleNavigate}
          />
        </SidebarContent>
        <SidebarFooter>
          <UserMenu />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background/95 px-4 supports-backdrop-filter:bg-background/80 supports-backdrop-filter:backdrop-blur-sm">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-1 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="max-sm:hidden">
                <BreadcrumbLink
                  href="/dashboard"
                  onClick={(event) => handleNavigate(event, "/dashboard")}
                >
                  Acme Inc
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="max-sm:hidden" />
              <BreadcrumbItem>
                <BreadcrumbPage>{findTitle(activeHref)}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div className={cn("flex flex-1 flex-col gap-4 p-4 md:p-6")}>
          {children ?? <AppShellPlaceholder />}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

function AppShellPlaceholder() {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="aspect-video rounded-xl border border-dashed border-border bg-muted/40"
          />
        ))}
      </div>
      <div className="min-h-64 flex-1 rounded-xl border border-dashed border-border bg-muted/40" />
    </>
  )
}

export { AppShellBlock }
