/*! @license MIT | baseui-cn/portal-shell | https://baseui-cn.com */
"use client"

import * as React from "react"
import {
  BellIcon,
  BuildingIcon,
  ChartColumnIcon,
  ChevronsUpDownIcon,
  FileTextIcon,
  LayoutDashboardIcon,
  LifeBuoyIcon,
  LogOutIcon,
  SettingsIcon,
  UsersIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

export interface PortalShellLink {
  title: string
  href: string
  icon: LucideIcon
  badge?: string
  /** Roles that see this link. Leave it out to show it to everyone. */
  roles?: string[]
}

export interface PortalShellGroup {
  label: string
  links: PortalShellLink[]
}

export interface PortalShellOrganization {
  id: string
  name: string
}

export interface PortalShellNotification {
  id: string
  title: string
  time: string
  unread?: boolean
}

export interface PortalShellUser {
  name: string
  email: string
  initials: string
}

const sampleOrganizations: PortalShellOrganization[] = [
  { id: "northwind", name: "Northwind Traders" },
  { id: "globex", name: "Globex" },
  { id: "initech", name: "Initech" },
]

const sampleGroups: PortalShellGroup[] = [
  {
    label: "Overview",
    links: [
      { title: "Dashboard", href: "/", icon: LayoutDashboardIcon },
      { title: "Documents", href: "/documents", icon: FileTextIcon, badge: "3" },
      { title: "Reports", href: "/reports", icon: ChartColumnIcon },
    ],
  },
  {
    label: "Administration",
    links: [
      { title: "People", href: "/people", icon: UsersIcon, roles: ["Admin"] },
      { title: "Invoices", href: "/invoices", icon: WalletIcon, roles: ["Admin", "Finance"] },
      { title: "Settings", href: "/settings", icon: SettingsIcon, roles: ["Admin"] },
    ],
  },
]

const sampleNotifications: PortalShellNotification[] = [
  { id: "1", title: "Q4 report is ready to review", time: "10 min ago", unread: true },
  { id: "2", title: "Sam Ortiz signed the renewal", time: "Yesterday" },
]

const sampleUser: PortalShellUser = {
  name: "Ada Park",
  email: "ada@acme.com",
  initials: "AP",
}

export interface PortalShellBlockProps {
  groups?: PortalShellGroup[]
  /** Role of the signed-in person. Hides links whose `roles` leave it out. */
  role?: string
  organizations?: PortalShellOrganization[]
  /** The open organization. */
  organizationId?: string
  onOrganizationChange?: (id: string) => void
  notifications?: PortalShellNotification[]
  user?: PortalShellUser
  /** Current page. Pass your router's pathname. */
  activeHref?: string
  /** Current page on first render when `activeHref` is not set. */
  defaultActiveHref?: string
  /** Called when a link is chosen. Pass your router's navigate function. */
  onNavigate?: (href: string) => void
  onLogOut?: () => void
  helpHref?: string
  /** Product name in the header. */
  brand?: React.ReactNode
  children?: React.ReactNode
  className?: string
}

function OrganizationSwitcher({
  organizations,
  value,
  onChange,
}: {
  organizations: PortalShellOrganization[]
  value?: string
  onChange: (id: string) => void
}) {
  const active = organizations.find((organization) => organization.id === value)

  return (
    <DropdownMenu data-bcn="portal-shell">
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="sm" className="min-w-0 shrink">
            <BuildingIcon aria-hidden="true" className="text-muted-foreground" />
            <span className="sr-only">Organization: </span>
            <span className="min-w-0 truncate">{active?.name ?? "Choose an organization"}</span>
            <ChevronsUpDownIcon aria-hidden="true" className="text-muted-foreground" />
          </Button>
        }
      />
      <DropdownMenuContent className="w-60" align="start">
        <DropdownMenuRadioGroup value={value} onValueChange={(id) => onChange(String(id))}>
          <DropdownMenuLabel>Organizations</DropdownMenuLabel>
          {organizations.map((organization) => (
            <DropdownMenuRadioItem key={organization.id} value={organization.id} closeOnClick>
              {organization.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function Notifications({ items }: { items: PortalShellNotification[] }) {
  const unread = items.filter((item) => item.unread).length

  return (
    <Popover data-bcn="portal-shell">
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground"
            aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
          >
            <span className="relative flex">
              <BellIcon aria-hidden="true" />
              {unread ? (
                <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-primary ring-2 ring-background" />
              ) : null}
            </span>
          </Button>
        }
      />
      <PopoverContent align="end" className="w-80 max-w-(--available-width)">
        <PopoverTitle>Notifications</PopoverTitle>
        {items.length > 0 ? (
          <ul className="mt-2 flex list-none flex-col gap-3 p-0">
            {items.map((item) => (
              <li key={item.id} className="flex items-start gap-2 text-sm/5">
                <span
                  className={
                    item.unread
                      ? "mt-1.5 size-2 shrink-0 rounded-full bg-primary"
                      : "mt-1.5 size-2 shrink-0"
                  }
                >
                  {item.unread ? <span className="sr-only">Unread</span> : null}
                </span>
                <span className="flex min-w-0 flex-col">
                  {item.title}
                  <span className="text-xs/4 text-muted-foreground">{item.time}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm/5 text-muted-foreground">You&apos;re all caught up.</p>
        )}
      </PopoverContent>
    </Popover>
  )
}

function PortalShellBlock({
  groups = sampleGroups,
  role = "Admin",
  organizations = sampleOrganizations,
  organizationId: organizationIdProp,
  onOrganizationChange,
  notifications = sampleNotifications,
  user = sampleUser,
  activeHref: activeHrefProp,
  defaultActiveHref,
  onNavigate,
  onLogOut,
  helpHref = "/help",
  brand = "Acme Portal",
  children,
  className,
}: PortalShellBlockProps) {
  const [internalHref, setInternalHref] = React.useState(
    defaultActiveHref ?? groups[0]?.links[0]?.href
  )
  const activeHref = activeHrefProp ?? internalHref
  const [internalOrganization, setInternalOrganization] = React.useState(organizations[0]?.id)
  const organizationId = organizationIdProp ?? internalOrganization

  const visible = groups
    .map((group) => ({
      ...group,
      links: group.links.filter((link) => !link.roles || link.roles.includes(role)),
    }))
    .filter((group) => group.links.length > 0)
  const activeTitle = groups
    .flatMap((group) => group.links)
    .find((link) => link.href === activeHref)?.title

  const navigate = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    // Cmd, Ctrl and Shift clicks still open a new tab or window.
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    setInternalHref(href)
    onNavigate?.(href)
  }

  const renderLink = (link: PortalShellLink) => (
    <SidebarMenuItem key={link.href}>
      <SidebarMenuButton
        tooltip={link.title}
        isActive={link.href === activeHref}
        render={
          <a
            href={link.href}
            aria-current={link.href === activeHref ? "page" : undefined}
            onClick={(event) => navigate(event, link.href)}
          />
        }
      >
        <link.icon aria-hidden="true" />
        <span>{link.title}</span>
      </SidebarMenuButton>
      {link.badge ? <SidebarMenuBadge>{link.badge}</SidebarMenuBadge> : null}
    </SidebarMenuItem>
  )

  return (
    // The header spans the full width, so the provider stacks it above the sidebar and page.
    <SidebarProvider data-bcn="portal-shell" className={cn("flex-col", className)}>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-3">
        <SidebarTrigger />
        <span className="shrink-0 text-sm/5 font-semibold max-sm:sr-only">{brand}</span>
        <span aria-hidden="true" className="text-border max-sm:hidden">
          /
        </span>
        <OrganizationSwitcher
          organizations={organizations}
          value={organizationId}
          onChange={(id) => {
            setInternalOrganization(id)
            onOrganizationChange?.(id)
          }}
        />
        <div className="ml-auto flex shrink-0 items-center gap-1">
          <Notifications items={notifications} />
          <DropdownMenu>
            <DropdownMenuTrigger
              className="cursor-pointer rounded-full border-0 bg-transparent p-0"
              aria-label={`Account menu for ${user.name}`}
            >
              <Avatar size="sm">
                <AvatarFallback>{user.initials}</AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate">{user.email}</span>
                  <Badge variant="secondary">{role}</Badge>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onLogOut}>
                <LogOutIcon aria-hidden="true" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <div className="flex min-h-0 flex-1">
        <Sidebar collapsible="icon">
          <SidebarContent>
            <nav aria-label="Main">
              {visible.map((group) => (
                <SidebarGroup key={group.label}>
                  <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>{group.links.map(renderLink)}</SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              ))}
            </nav>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              {renderLink({ title: "Help", href: helpHref, icon: LifeBuoyIcon })}
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
            {children ?? (
              <>
                <h1 className="text-xl/7 font-semibold">{activeTitle ?? "Help"}</h1>
                <div className="grid gap-4 sm:grid-cols-3">
                  {["one", "two", "three"].map((key) => (
                    <div
                      key={key}
                      className="h-28 rounded-xl border border-dashed border-border bg-muted/40"
                    />
                  ))}
                </div>
                <div className="min-h-48 flex-1 rounded-xl border border-dashed border-border bg-muted/40" />
              </>
            )}
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}

export { PortalShellBlock }
