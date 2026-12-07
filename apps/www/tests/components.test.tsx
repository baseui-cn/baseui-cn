import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

describe("Button", () => {
  it("stays focusable and ignores clicks while loading", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>
    )
    const button = screen.getByRole("button")
    expect(button).not.toBeDisabled()
    expect(button).toHaveAttribute("aria-disabled", "true")
    expect(button).toHaveAttribute("aria-busy", "true")

    await user.tab()
    expect(button).toHaveFocus()
    await user.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it("is removed from the tab order when disabled", () => {
    render(<Button disabled>Save</Button>)
    expect(screen.getByRole("button")).toBeDisabled()
  })
})

function DrawerHarness(props: {
  rootSide?: "top" | "bottom" | "left" | "right"
  contentSide?: "top" | "bottom" | "left" | "right"
}) {
  return (
    <Drawer side={props.rootSide}>
      <DrawerTrigger render={<Button>Open</Button>} />
      <DrawerContent side={props.contentSide}>
        <DrawerTitle>Settings</DrawerTitle>
        <DrawerDescription>Preferences</DrawerDescription>
      </DrawerContent>
    </Drawer>
  )
}

describe("Drawer", () => {
  it.each([
    ["root side", { rootSide: "left" as const }, "left", "left"],
    ["content side", { contentSide: "bottom" as const }, "bottom", "down"],
    ["default", {}, "right", "right"],
  ])("keeps side and swipe direction in sync (%s)", async (_label, props, side, swipe) => {
    const user = userEvent.setup()
    render(<DrawerHarness {...props} />)
    await user.click(screen.getByRole("button", { name: "Open" }))
    const dialog = await screen.findByRole("dialog")
    expect(dialog).toHaveAttribute("data-side", side)
    await waitFor(() => expect(dialog).toHaveAttribute("data-swipe-direction", swipe))
  })
})

describe("Dialog", () => {
  it("opens from its trigger, is named by its title and closes on Escape", async () => {
    const user = userEvent.setup()
    render(
      <Dialog>
        <DialogTrigger render={<Button>Edit profile</Button>} />
        <DialogContent>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>Change your details.</DialogDescription>
        </DialogContent>
      </Dialog>
    )
    await user.click(screen.getByRole("button", { name: "Edit profile" }))
    expect(await screen.findByRole("dialog", { name: "Edit profile" })).toBeInTheDocument()
    await user.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })
})

describe("overlay composition", () => {
  it("lets a Select inside a Drawer open and pick a value without closing the Drawer", async () => {
    const user = userEvent.setup()
    render(
      <Drawer side="right">
        <DrawerTrigger render={<Button>Open drawer</Button>} />
        <DrawerContent>
          <DrawerTitle>Filters</DrawerTitle>
          <Select items={{ open: "Open", closed: "Closed" }}>
            <SelectTrigger aria-label="Status">
              <SelectValue placeholder="Any status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
        </DrawerContent>
      </Drawer>
    )
    await user.click(screen.getByRole("button", { name: "Open drawer" }))
    const drawer = await screen.findByRole("dialog", { name: "Filters" })

    await user.click(screen.getByRole("combobox", { name: "Status" }))
    await user.click(await screen.findByRole("option", { name: "Closed" }))

    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument())
    expect(screen.getByRole("combobox", { name: "Status" })).toHaveTextContent("Closed")
    expect(drawer).toBeInTheDocument()
  })
})
