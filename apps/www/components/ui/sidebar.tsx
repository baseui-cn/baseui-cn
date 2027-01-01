/*! @license MIT | baseui-cn/sidebar | https://baseui-cn.com */
"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { PanelLeftIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

const SIDEBAR_WIDTH = "16rem"
const SIDEBAR_WIDTH_ICON = "3rem"
const MOBILE_QUERY = "(max-width: 767px)"

type SidebarState = "expanded" | "collapsed"
type SidebarSide = "left" | "right"
type SidebarCollapsible = "offcanvas" | "icon" | "none"
type SidebarVariant = "sidebar" | "floating" | "inset"

interface SidebarContextValue {
  state: SidebarState
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null)

function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.")
  }
  return context
}

function subscribeToMobileQuery(onChange: () => void) {
  const query = window.matchMedia(MOBILE_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

// Server and first client render treat the viewport as desktop. The desktop
// sidebar is hidden below md with CSS, so nothing flashes on phones.
function useIsMobile() {
  return React.useSyncExternalStore(
    subscribeToMobileQuery,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false
  )
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || Boolean(target.closest("input, textarea, select"))
}

type SidebarProviderProps = React.ComponentProps<"div"> & {
  /** Initial desktop state when uncontrolled. */
  defaultOpen?: boolean
  /** Controlled desktop state. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Key pressed with Cmd or Ctrl to toggle the sidebar. Pass `false` to turn it off. */
  keyboardShortcut?: string | false
}

function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  keyboardShortcut = "b",
  className,
  style,
  children,
  ...props
}: SidebarProviderProps) {
  const isMobile = useIsMobile()
  const [openMobile, setOpenMobile] = React.useState(false)
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const open = openProp ?? internalOpen

  const setOpen = React.useCallback(
    (value: boolean) => {
      if (openProp === undefined) setInternalOpen(value)
      onOpenChange?.(value)
    },
    [openProp, onOpenChange]
  )

  const toggleSidebar = React.useCallback(() => {
    if (isMobile) setOpenMobile((current) => !current)
    else setOpen(!open)
  }, [isMobile, open, setOpen])

  React.useEffect(() => {
    if (!keyboardShortcut) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() === keyboardShortcut.toLowerCase() &&
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        !event.shiftKey &&
        !isEditableTarget(event.target)
      ) {
        event.preventDefault()
        toggleSidebar()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [keyboardShortcut, toggleSidebar])

  // Leaving the mobile layout closes the drawer so it never reopens unexpectedly.
  React.useEffect(() => {
    if (!isMobile) setOpenMobile(false)
  }, [isMobile])

  const contextValue = React.useMemo<SidebarContextValue>(
    () => ({
      state: open ? "expanded" : "collapsed",
      open,
      setOpen,
      openMobile,
      setOpenMobile,
      isMobile,
      toggleSidebar,
    }),
    [open, setOpen, openMobile, isMobile, toggleSidebar]
  )

  return (
    <SidebarContext.Provider value={contextValue}>
      <TooltipProvider delay={0}>
        <div
          data-bcn="sidebar"
          data-slot="sidebar-wrapper"
          style={
            {
              "--sidebar-width": SIDEBAR_WIDTH,
              "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
              ...style,
            } as React.CSSProperties
          }
          className={cn(
            "group/sidebar-wrapper flex h-svh w-full overflow-hidden bg-background text-foreground",
            // With an inset sidebar, the page becomes a card on the sidebar's surface.
            "md:has-[>[data-variant=inset]]:bg-muted/40",
            "md:[&:has(>[data-variant=inset])>[data-slot=sidebar-inset]]:m-2 md:[&:has(>[data-variant=inset])>[data-slot=sidebar-inset]]:rounded-xl md:[&:has(>[data-variant=inset])>[data-slot=sidebar-inset]]:border md:[&:has(>[data-variant=inset])>[data-slot=sidebar-inset]]:border-border md:[&:has(>[data-variant=inset])>[data-slot=sidebar-inset]]:shadow-xs",
            "md:[&:has(>[data-variant=inset][data-side=left]:not([data-collapsible=offcanvas]))>[data-slot=sidebar-inset]]:ml-0 md:[&:has(>[data-variant=inset][data-side=right]:not([data-collapsible=offcanvas]))>[data-slot=sidebar-inset]]:mr-0",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </TooltipProvider>
    </SidebarContext.Provider>
  )
}

type SidebarProps = React.ComponentProps<"div"> & {
  side?: SidebarSide
  /**
   * How the desktop sidebar collapses: slide fully away (`offcanvas`), shrink
   * to an icon rail (`icon`), or stay open (`none`). Phones always use a drawer.
   */
  collapsible?: SidebarCollapsible
  /**
   * Desktop look: flush with the edge (`sidebar`), a raised card (`floating`),
   * or flat behind a raised page (`inset`). Phones always use a drawer.
   */
  variant?: SidebarVariant
  /** Accessible name of the mobile drawer. */
  mobileLabel?: string
}

const sidebarSurface = "bg-muted/40 text-foreground"
const floatingSurface =
  "flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card text-foreground shadow-sm"
// No gap on the page side, so lines in the page run all the way to the card.
const floatingGap = { left: "py-2 pl-2", right: "py-2 pr-2" } as const

function Sidebar({
  side = "left",
  collapsible = "offcanvas",
  variant = "sidebar",
  mobileLabel = "Navigation",
  className,
  children,
  ...props
}: SidebarProps) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar()

  if (collapsible === "none") {
    return (
      <div
        data-bcn="sidebar"
        data-slot="sidebar"
        data-side={side}
        data-variant={variant}
        className={cn(
          "group/sidebar flex h-full w-(--sidebar-width) shrink-0 flex-col",
          side === "right" && "order-last",
          variant === "sidebar" && [
            sidebarSurface,
            side === "left" ? "border-r border-border" : "border-l border-border",
          ],
          variant === "floating" && floatingGap[side],
          className
        )}
        {...props}
      >
        {variant === "floating" ? (
          <div data-bcn="sidebar" data-slot="sidebar-inner" className={floatingSurface}>
            {children}
          </div>
        ) : (
          children
        )}
      </div>
    )
  }

  if (isMobile) {
    return (
      <Drawer open={openMobile} onOpenChange={setOpenMobile} side={side}>
        <DrawerContent
          data-bcn="sidebar"
          data-slot="sidebar-mobile"
          className={cn(
            // The drawer is portaled outside the provider, so its width is set here.
            "bg-card p-0",
            side === "left"
              ? "data-[side=left]:w-[min(18rem,calc(100%_-_16px))]"
              : "data-[side=right]:w-[min(18rem,calc(100%_-_16px))]"
          )}
        >
          <DrawerTitle className="sr-only">{mobileLabel}</DrawerTitle>
          <div
            data-bcn="sidebar"
            data-slot="sidebar"
            data-mobile="true"
            data-side={side}
            // Following a link from the drawer closes it, as a page change would.
            onClickCapture={(event) => {
              if ((event.target as Element).closest("a[href]")) setOpenMobile(false)
            }}
            className={cn("group/sidebar flex min-h-0 flex-1 flex-col", className)}
            {...props}
          >
            {children}
          </div>
        </DrawerContent>
      </Drawer>
    )
  }

  const collapsed = state === "collapsed"

  return (
    <div
      data-bcn="sidebar"
      data-slot="sidebar"
      data-state={state}
      data-collapsible={collapsed ? collapsible : ""}
      data-side={side}
      data-variant={variant}
      inert={collapsed && collapsible === "offcanvas" ? true : undefined}
      className={cn(
        "group/sidebar hidden h-full shrink-0 overflow-hidden md:block",
        "w-(--sidebar-width) transition-[width] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none",
        "data-[collapsible=offcanvas]:w-0 data-[collapsible=icon]:w-(--sidebar-width-icon)",
        side === "right" && "order-last",
        variant === "sidebar" && [
          sidebarSurface,
          side === "left"
            ? "border-r border-border data-[collapsible=offcanvas]:border-r-0"
            : "border-l border-border data-[collapsible=offcanvas]:border-l-0",
        ],
        // Room for the outer gap and border of the card, so the icons still fit.
        variant === "floating" &&
          "data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+--spacing(2)+2px)]",
        className
      )}
      {...props}
    >
      <div
        data-bcn="sidebar"
        data-slot="sidebar-inner"
        className={cn(
          "flex h-full w-(--sidebar-width) flex-col group-data-[collapsible=icon]/sidebar:w-(--sidebar-width-icon)",
          variant === "floating" && [
            floatingGap[side],
            "group-data-[collapsible=icon]/sidebar:w-[calc(var(--sidebar-width-icon)+--spacing(2)+2px)]",
          ]
        )}
      >
        {variant === "floating" ? <div className={floatingSurface}>{children}</div> : children}
      </div>
    </div>
  )
}

function SidebarTrigger({
  className,
  onClick,
  children,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { toggleSidebar, isMobile, open, openMobile } = useSidebar()

  return (
    <Button
      data-bcn="sidebar"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      aria-label="Toggle sidebar"
      aria-expanded={isMobile ? openMobile : open}
      className={cn("text-muted-foreground", className)}
      onClick={(event) => {
        onClick?.(event)
        toggleSidebar()
      }}
      {...props}
    >
      {children ?? <PanelLeftIcon aria-hidden="true" />}
    </Button>
  )
}

function SidebarInset({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main
      data-bcn="sidebar"
      data-slot="sidebar-inset"
      className={cn(
        "relative flex min-w-0 flex-1 flex-col overflow-y-auto bg-background",
        className
      )}
      {...props}
    />
  )
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-bcn="sidebar"
      data-slot="sidebar-header"
      className={cn("flex flex-col gap-2 p-2", className)}
      {...props}
    />
  )
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-bcn="sidebar"
      data-slot="sidebar-footer"
      className={cn("mt-auto flex flex-col gap-2 p-2", className)}
      {...props}
    />
  )
}

function SidebarSeparator({ className, ...props }: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-bcn="sidebar"
      data-slot="sidebar-separator"
      className={cn("mx-2 data-[orientation=horizontal]:w-auto", className)}
      {...props}
    />
  )
}

function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-bcn="sidebar"
      data-slot="sidebar-content"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain group-data-[collapsible=icon]/sidebar:overflow-hidden",
        className
      )}
      {...props}
    />
  )
}

function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-bcn="sidebar"
      data-slot="sidebar-group"
      className={cn("relative flex w-full min-w-0 flex-col p-2", className)}
      {...props}
    />
  )
}

const sidebarActionClasses =
  "absolute flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none [&>svg]:size-4 [&>svg]:shrink-0 [@media(hover:hover)]:hover:bg-accent [@media(hover:hover)]:hover:text-accent-foreground data-popup-open:bg-accent data-popup-open:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight]"

function SidebarGroupLabel({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        className: cn(
          "flex h-8 shrink-0 items-center gap-2 rounded-lg px-2 text-xs/4 font-medium text-muted-foreground outline-none [&>svg]:size-4 [&>svg]:shrink-0",
          "transition-[margin,opacity] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          "group-data-[collapsible=icon]/sidebar:-mt-8 group-data-[collapsible=icon]/sidebar:opacity-0",
          className
        ),
      },
      props
    ),
    state: { slot: "sidebar-group-label" },
  })
}

/** Button at the end of a group label, such as "New project". Needs an `aria-label`. */
function SidebarGroupAction({ className, render, ...props }: useRender.ComponentProps<"button">) {
  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(
      {
        className: cn(
          sidebarActionClasses,
          "top-3 right-3 group-data-[collapsible=icon]/sidebar:hidden",
          className
        ),
        type: render ? undefined : "button",
      },
      props
    ),
    state: { slot: "sidebar-group-action" },
  })
}

function SidebarGroupContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-bcn="sidebar"
      data-slot="sidebar-group-content"
      className={cn("w-full text-sm", className)}
      {...props}
    />
  )
}

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-bcn="sidebar"
      data-slot="sidebar-menu"
      className={cn("flex w-full min-w-0 list-none flex-col gap-0.5 p-0", className)}
      {...props}
    />
  )
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-bcn="sidebar"
      data-slot="sidebar-menu-item"
      className={cn("group/menu-item relative", className)}
      {...props}
    />
  )
}

const sidebarMenuButtonSizes = {
  sm: "h-7 text-xs/4",
  default: "h-8 text-sm/5",
  lg: "h-12 text-sm/5 group-data-[collapsible=icon]/sidebar:p-0!",
} as const

type SidebarMenuButtonProps = useRender.ComponentProps<"button"> & {
  /** Marks the current page or selection. */
  isActive?: boolean
  size?: keyof typeof sidebarMenuButtonSizes
  /** Label shown beside the button while the sidebar is collapsed to icons. */
  tooltip?: React.ReactNode
}

function SidebarMenuButton({
  isActive = false,
  size = "default",
  tooltip,
  className,
  render,
  ...props
}: SidebarMenuButtonProps) {
  const { isMobile, state } = useSidebar()

  const button = useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(
      {
        className: cn(
          "peer/menu-button flex w-full min-w-0 cursor-pointer items-center gap-2 overflow-hidden rounded-lg border-0 bg-transparent p-2 text-left text-foreground no-underline outline-none",
          "transition-[width,height,padding,background-color,color] duration-100 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none",
          "[@media(hover:hover)]:hover:bg-muted active:bg-muted",
          "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight]",
          "data-active:bg-accent data-active:font-medium data-active:text-accent-foreground",
          "data-popup-open:bg-muted",
          "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
          "group-has-data-[slot=sidebar-menu-badge]/menu-item:pr-9",
          "group-has-data-[sidebar-action=always]/menu-item:pr-9 group-has-[[data-sidebar-action=hover]]/menu-item:group-hover/menu-item:pr-9 group-has-[[data-sidebar-action=hover]]/menu-item:group-focus-within/menu-item:pr-9 group-has-[[data-sidebar-action][data-popup-open]]/menu-item:pr-9",
          // Touch targets for the row and its action are 44px, so they need a taller row.
          "pointer-coarse:group-has-[[data-sidebar-action]]/menu-item:h-11 pointer-coarse:group-has-[[data-sidebar-action]]/menu-item:pr-11!",
          "group-data-[collapsible=icon]/sidebar:size-8! group-data-[collapsible=icon]/sidebar:p-2!",
          "[&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0",
          sidebarMenuButtonSizes[size],
          className
        ),
        type: render ? undefined : "button",
      },
      props
    ),
    state: { slot: "sidebar-menu-button", active: isActive, size },
    stateAttributesMapping: {
      active: (value) => (value ? { "data-active": "" } : null),
      size: (value) => ({ "data-size": String(value) }),
    },
  })

  if (!tooltip || isMobile || state !== "collapsed") return button

  return (
    <Tooltip data-bcn="sidebar">
      <TooltipTrigger render={button} />
      <TooltipContent side="right" align="center">
        {tooltip}
      </TooltipContent>
    </Tooltip>
  )
}

function SidebarMenuBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-bcn="sidebar"
      data-slot="sidebar-menu-badge"
      className={cn(
        "pointer-events-none absolute top-1/2 right-1.5 flex h-5 min-w-5 -translate-y-1/2 items-center justify-center rounded-md px-1 text-xs/4 font-medium text-muted-foreground tabular-nums select-none",
        "peer-data-active/menu-button:text-accent-foreground",
        "group-data-[collapsible=icon]/sidebar:hidden",
        className
      )}
      {...props}
    />
  )
}

type SidebarMenuActionProps = useRender.ComponentProps<"button"> & {
  /** Hides the action until the row is hovered or focused. Touch screens always show it. */
  showOnHover?: boolean
}

/** Second button in a row, such as a "More" menu. Needs an `aria-label`. */
function SidebarMenuAction({
  showOnHover = false,
  className,
  render,
  ...props
}: SidebarMenuActionProps) {
  // Not `data-slot`, because a menu trigger that renders this button replaces it.
  const action = { "data-sidebar-action": showOnHover ? "hover" : "always" }

  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(
      {
        ...action,
        className: cn(
          sidebarActionClasses,
          "top-1/2 right-1 -translate-y-1/2 pointer-coarse:right-0 group-data-[collapsible=icon]/sidebar:hidden",
          showOnHover &&
            "[@media(hover:hover)]:opacity-0 group-hover/menu-item:opacity-100 group-focus-within/menu-item:opacity-100 data-popup-open:opacity-100",
          className
        ),
        type: render ? undefined : "button",
      },
      props
    ),
    state: { slot: "sidebar-menu-action" },
  })
}

function SidebarMenuSub({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-bcn="sidebar"
      data-slot="sidebar-menu-sub"
      className={cn(
        "mx-3.5 flex min-w-0 list-none flex-col gap-0.5 border-l border-border px-2.5 py-0.5",
        "group-data-[collapsible=icon]/sidebar:hidden",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuSubItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-bcn="sidebar"
      data-slot="sidebar-menu-sub-item"
      className={cn("group/menu-sub-item relative", className)}
      {...props}
    />
  )
}

type SidebarMenuSubButtonProps = useRender.ComponentProps<"a"> & {
  isActive?: boolean
}

function SidebarMenuSubButton({
  isActive = false,
  className,
  render,
  ...props
}: SidebarMenuSubButtonProps) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        className: cn(
          "flex h-7 min-w-0 items-center gap-2 overflow-hidden rounded-lg px-2 text-sm/5 text-muted-foreground no-underline outline-none",
          "transition-[background-color,color] duration-100 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none",
          "[@media(hover:hover)]:hover:bg-muted [@media(hover:hover)]:hover:text-foreground",
          "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
          "data-active:bg-accent data-active:font-medium data-active:text-accent-foreground",
          "aria-disabled:pointer-events-none aria-disabled:opacity-50",
          "[&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0",
          className
        ),
      },
      props
    ),
    state: { slot: "sidebar-menu-sub-button", active: isActive },
    stateAttributesMapping: {
      active: (value) => (value ? { "data-active": "" } : null),
    },
  })
}

export type {
  SidebarProps,
  SidebarProviderProps,
  SidebarMenuActionProps,
  SidebarMenuButtonProps,
  SidebarState,
  SidebarVariant,
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
}
