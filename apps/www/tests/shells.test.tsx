import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { AppShellBlock } from "@/components/ui/app-shell"
import { ChatShellBlock } from "@/components/ui/chat-shell"
import { EditorShellBlock } from "@/components/ui/editor-shell"
import { InboxShellBlock } from "@/components/ui/inbox-shell"
import { PortalShellBlock } from "@/components/ui/portal-shell"
import { SettingsShellBlock } from "@/components/ui/settings-shell"

describe("AppShellBlock", () => {
  it("follows activeHref and reports navigation", async () => {
    const onNavigate = vi.fn()
    render(<AppShellBlock activeHref="/members" onNavigate={onNavigate} variant="inset" />)
    expect(screen.getByRole("link", { name: "Members" })).toHaveAttribute("aria-current", "page")
    await userEvent.click(screen.getByRole("link", { name: "Billing" }))
    expect(onNavigate).toHaveBeenCalledWith("/billing")
    expect(screen.getByRole("link", { name: "Members" })).toHaveAttribute("aria-current", "page")
  })
})

describe("ChatShellBlock", () => {
  it("renames and deletes a chat", async () => {
    const user = userEvent.setup()
    const onRenameChat = vi.fn()
    const onDeleteChat = vi.fn()
    render(<ChatShellBlock onRenameChat={onRenameChat} onDeleteChat={onDeleteChat} />)

    await user.click(screen.getByRole("button", { name: "Options for Two-day offsite agenda" }))
    await user.click(await screen.findByRole("menuitem", { name: "Rename" }))
    const input = await screen.findByRole("textbox", { name: "Chat title" })
    await user.clear(input)
    await user.type(input, "Offsite{Enter}")
    expect(onRenameChat).toHaveBeenCalledWith("offsite", "Offsite")
    expect(await screen.findByRole("link", { name: "Offsite" })).toBeInTheDocument()

    await user.click(await screen.findByRole("button", { name: "Options for Offsite" }))
    await user.click(await screen.findByRole("menuitem", { name: "Delete" }))
    const dialog = await screen.findByRole("alertdialog")
    expect(onDeleteChat).not.toHaveBeenCalled()
    await user.click(within(dialog).getByRole("button", { name: "Delete" }))
    expect(onDeleteChat).toHaveBeenCalledWith("offsite")
    await waitFor(() => expect(screen.queryByRole("link", { name: "Offsite" })).toBeNull())
  })

  it("filters the history and says when nothing matches", async () => {
    render(<ChatShellBlock />)
    const search = screen.getByRole("searchbox", { name: "Search chats" })
    await userEvent.type(search, "webhook")
    expect(screen.getAllByRole("link")).toHaveLength(1)
    await userEvent.type(search, "zzz")
    expect(screen.queryAllByRole("link")).toHaveLength(0)
    expect(screen.getByText(/No chats match/)).toBeInTheDocument()
  })
})

describe("InboxShellBlock", () => {
  it("opens an item and filters by unread and folder", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <InboxShellBlock onSelect={onSelect}>{(item) => <p>Open: {item.id}</p>}</InboxShellBlock>
    )
    await user.click(screen.getByRole("button", { name: /Omar Reyes/ }))
    expect(onSelect).toHaveBeenCalledWith("3")
    expect(screen.getByText("Open: 3")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Unread" }))
    expect(screen.queryByRole("button", { name: /Omar Reyes/ })).toBeNull()
    await user.click(screen.getByRole("button", { name: "Sent" }))
    expect(screen.getByText("You're all caught up.")).toBeInTheDocument()
  })
})

describe("EditorShellBlock", () => {
  it("filters the tree down to matches and their branches", async () => {
    const onSelect = vi.fn()
    render(<EditorShellBlock onSelect={onSelect} />)
    expect(screen.queryByRole("button", { name: /total/ })).toBeNull()
    await userEvent.type(screen.getByRole("searchbox"), "total")
    expect(screen.queryByRole("button", { name: /customers/ })).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: /total/ }))
    expect(onSelect).toHaveBeenCalledWith("orders.total")
  })

  it("toggles each panel on its own", async () => {
    render(<EditorShellBlock />)
    const left = screen.getByRole("button", { name: "Toggle Explorer" })
    const right = screen.getByRole("button", { name: "Toggle Inspector" })
    await userEvent.click(right)
    expect(right).toHaveAttribute("aria-expanded", "false")
    expect(left).toHaveAttribute("aria-expanded", "true")
  })
})

describe("SettingsShellBlock", () => {
  it("finds a page by keyword", async () => {
    render(<SettingsShellBlock />)
    await userEvent.type(screen.getByRole("searchbox"), "2fa")
    const pages = within(screen.getByRole("navigation", { name: "Settings" }))
    expect(pages.getAllByRole("link").map((link) => link.textContent)).toEqual(["Security"])
  })
})

describe("PortalShellBlock", () => {
  it("shows only the links for the role", () => {
    render(<PortalShellBlock role="Finance" />)
    expect(screen.getByRole("link", { name: "Invoices" })).toBeInTheDocument()
    expect(screen.queryByRole("link", { name: "People" })).toBeNull()
  })
})
