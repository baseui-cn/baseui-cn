/*! @license MIT | baseui-cn/settings-shell | https://baseui-cn.com */
"use client"

import * as React from "react"
import {
  ArrowLeftIcon,
  BellIcon,
  CreditCardIcon,
  KeyRoundIcon,
  PaletteIcon,
  PlugIcon,
  SearchIcon,
  ShieldCheckIcon,
  UserIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react"

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

export interface SettingsShellPage {
  title: string
  href: string
  icon: LucideIcon
  /** Line under the page title. */
  description?: string
  /** Other words that find this page in the search, such as "2FA". */
  keywords?: string[]
}

export interface SettingsShellGroup {
  label: string
  pages: SettingsShellPage[]
}

const sampleGroups: SettingsShellGroup[] = [
  {
    label: "Account",
    pages: [
      {
        title: "Profile",
        href: "/settings/profile",
        icon: UserIcon,
        description: "Your name, photo and contact details.",
        keywords: ["name", "avatar", "email"],
      },
      {
        title: "Appearance",
        href: "/settings/appearance",
        icon: PaletteIcon,
        description: "Theme, density and language.",
        keywords: ["dark mode", "theme", "language"],
      },
      {
        title: "Notifications",
        href: "/settings/notifications",
        icon: BellIcon,
        description: "What we send you, and where.",
        keywords: ["email", "push", "digest"],
      },
      {
        title: "Security",
        href: "/settings/security",
        icon: ShieldCheckIcon,
        description: "Password, two-step sign-in and active sessions.",
        keywords: ["password", "2fa", "passkey", "sessions"],
      },
    ],
  },
  {
    label: "Workspace",
    pages: [
      {
        title: "Members",
        href: "/settings/members",
        icon: UsersIcon,
        description: "Who can access this workspace, and their roles.",
        keywords: ["invite", "roles", "team"],
      },
      {
        title: "Billing",
        href: "/settings/billing",
        icon: CreditCardIcon,
        description: "Plan, payment method and invoices.",
        keywords: ["plan", "invoice", "card"],
      },
      {
        title: "Integrations",
        href: "/settings/integrations",
        icon: PlugIcon,
        description: "Apps connected to this workspace.",
        keywords: ["slack", "github", "webhooks"],
      },
      {
        title: "API keys",
        href: "/settings/api-keys",
        icon: KeyRoundIcon,
        description: "Keys for scripts and servers.",
        keywords: ["token", "secret", "developer"],
      },
    ],
  },
]

export interface SettingsShellBlockProps {
  groups?: SettingsShellGroup[]
  /** Current page. Pass your router's pathname. */
  activeHref?: string
  /** Current page on first render when `activeHref` is not set. */
  defaultActiveHref?: string
  /** Called when a page is chosen. Pass your router's navigate function. */
  onNavigate?: (href: string) => void
  /** Where the back link goes. */
  backHref?: string
  backLabel?: string
  /** The settings form. The block adds the page title above it. */
  children?: React.ReactNode
  className?: string
}

function SettingsShellBlock({
  groups = sampleGroups,
  activeHref: activeHrefProp,
  defaultActiveHref,
  onNavigate,
  backHref = "/",
  backLabel = "Back to app",
  children,
  className,
}: SettingsShellBlockProps) {
  const [internalHref, setInternalHref] = React.useState(
    defaultActiveHref ?? groups[0]?.pages[0]?.href
  )
  const activeHref = activeHrefProp ?? internalHref
  const [query, setQuery] = React.useState("")
  const search = query.trim().toLowerCase()

  const activePage = groups.flatMap((group) => group.pages).find((page) => page.href === activeHref)
  const visible = groups
    .map((group) => ({
      ...group,
      pages: group.pages.filter((page) =>
        [page.title, ...(page.keywords ?? [])].some((word) => word.toLowerCase().includes(search))
      ),
    }))
    .filter((group) => group.pages.length > 0)

  const navigate = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    // Cmd, Ctrl and Shift clicks still open a new tab or window.
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    setInternalHref(href)
    onNavigate?.(href)
  }

  return (
    // Always open on desktop, so there is no toggle to turn off. Phones use the drawer.
    <SidebarProvider data-bcn="settings-shell" open keyboardShortcut={false} className={className}>
      <Sidebar mobileLabel="Settings">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                className="text-muted-foreground"
                render={
                  <a
                    href={backHref}
                    onClick={(event) => {
                      if (onNavigate) navigate(event, backHref)
                    }}
                  />
                }
              >
                <ArrowLeftIcon aria-hidden="true" />
                <span>{backLabel}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <InputGroup>
            <InputGroupAddon>
              <SearchIcon aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              size="sm"
              type="search"
              aria-label="Search settings"
              placeholder="Search settings"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </InputGroup>
        </SidebarHeader>
        <SidebarContent>
          <nav aria-label="Settings">
            {visible.map((group) => (
              <SidebarGroup key={group.label}>
                <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.pages.map((page) => (
                      <SidebarMenuItem key={page.href}>
                        <SidebarMenuButton
                          isActive={page.href === activeHref}
                          render={
                            <a
                              href={page.href}
                              aria-current={page.href === activeHref ? "page" : undefined}
                              onClick={(event) => navigate(event, page.href)}
                            />
                          }
                        >
                          <page.icon aria-hidden="true" />
                          <span>{page.title}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </nav>
          <p role="status" className="px-4 text-sm/5 text-muted-foreground empty:hidden">
            {visible.length > 0 ? null : `No settings match “${query.trim()}”.`}
          </p>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background px-4 md:hidden">
          <SidebarTrigger className="-ml-1" aria-label="Open settings menu" />
          <span className="text-sm/5 font-medium">Settings</span>
        </div>
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-6 md:px-8 md:py-10">
          <header className="flex flex-col gap-1">
            <h1 className="text-xl/7 font-semibold">{activePage?.title ?? "Settings"}</h1>
            {activePage?.description ? (
              <p className="text-sm/5 text-muted-foreground">{activePage.description}</p>
            ) : null}
          </header>
          {children ?? (
            <>
              <div className="h-40 rounded-xl border border-dashed border-border bg-muted/40" />
              <div className="h-56 rounded-xl border border-dashed border-border bg-muted/40" />
            </>
          )}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export { SettingsShellBlock }
