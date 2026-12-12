"use client"

import { FileTextIcon, HomeIcon, InboxIcon, SearchIcon, SettingsIcon } from "lucide-react"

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
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

const items = [
  { title: "Home", icon: HomeIcon, active: true },
  { title: "Inbox", icon: InboxIcon, badge: "4" },
  { title: "Search", icon: SearchIcon },
  { title: "Documents", icon: FileTextIcon },
]

function DemoSidebar({ collapsible }: { collapsible: "icon" | "offcanvas" }) {
  return (
    <SidebarProvider
      keyboardShortcut={false}
      className="h-96 w-full rounded-xl border border-border"
    >
      <Sidebar collapsible={collapsible}>
        <SidebarHeader>
          <div className="flex h-8 items-center px-2 text-sm/5 font-semibold group-data-[collapsible=icon]/sidebar:justify-center group-data-[collapsible=icon]/sidebar:px-0">
            <span className="group-data-[collapsible=icon]/sidebar:hidden">Acme</span>
            <span
              aria-hidden="true"
              className="hidden group-data-[collapsible=icon]/sidebar:inline"
            >
              A
            </span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Application</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton isActive={item.active} tooltip={item.title}>
                      <item.icon aria-hidden="true" />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                    {item.badge ? <SidebarMenuBadge>{item.badge}</SidebarMenuBadge> : null}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Settings">
                <SettingsIcon aria-hidden="true" />
                <span>Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3">
          <SidebarTrigger />
          <span className="text-sm/5 font-medium">Home</span>
        </header>
        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="h-24 rounded-xl border border-dashed border-border bg-muted/40" />
          <div className="flex-1 rounded-xl border border-dashed border-border bg-muted/40" />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

function SidebarPreview() {
  return <DemoSidebar collapsible="icon" />
}

function SidebarOffcanvasPreview() {
  return <DemoSidebar collapsible="offcanvas" />
}

export const sidebarPreviewMap: Record<string, React.ComponentType> = {
  sidebar: SidebarPreview,
  "sidebar-demo": SidebarPreview,
  "sidebar-offcanvas-demo": SidebarOffcanvasPreview,
}
