import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { ActivityLog, type ActivityEvent } from "@/components/ui/activity-log"
import { AiInsightCard } from "@/components/ui/ai-insight-card"
import { BillingSettings, type BillingPlan } from "@/components/ui/billing-settings"
import { ImportWizard } from "@/components/ui/import-wizard"
import { KpiDashboard } from "@/components/ui/kpi-dashboard"
import { ListDetail, ListDetailItem } from "@/components/ui/list-detail"
import { PipelineBoard } from "@/components/ui/pipeline-board"
import { RecordFields } from "@/components/ui/record-detail"
import { DeleteRecordDialog, RecordForm, RecordFormError } from "@/components/ui/record-form"
import { ResourceTable, type ResourceColumn } from "@/components/ui/resource-table"
import { MembersSettings } from "@/components/ui/settings-pages"

describe("PipelineBoard", () => {
  const stages = [
    { id: "open", name: "Open" },
    { id: "won", name: "Won", kind: "won" as const },
  ]
  const deals = [{ id: "d1", name: "Annual renewal", stageId: "open", value: 24000 }]

  it("moves a deal from its menu and takes it back when saving fails", async () => {
    const user = userEvent.setup()
    const onMove = vi.fn(() => Promise.reject(new Error("This deal is locked.")))
    render(<PipelineBoard stages={stages} deals={deals} onMove={onMove} />)

    await user.click(screen.getByRole("button", { name: /Annual renewal/, expanded: false }))
    await user.click(await screen.findByRole("menuitem", { name: "Won" }))

    expect(onMove).toHaveBeenCalledWith({
      dealId: "d1",
      fromStageId: "open",
      toStageId: "won",
      beforeId: null,
      afterId: null,
    })
    expect(await screen.findByText(/This deal is locked/)).toBeInTheDocument()
  })
})

describe("ActivityLog", () => {
  const events: ActivityEvent[] = [
    {
      id: "1",
      at: "2026-12-20T10:00:00Z",
      actor: { name: "Maya" },
      action: "invited",
      target: { label: "Jonas" },
      category: "access",
    },
    {
      id: "2",
      at: "2026-12-21T10:00:00Z",
      actor: { name: "Priya" },
      action: "changed the plan of",
      target: { label: "Northwind" },
      category: "billing",
    },
  ]

  it("filters as people type", async () => {
    render(
      <ActivityLog
        events={events}
        categories={[
          { id: "access", label: "Access" },
          { id: "billing", label: "Billing" },
        ]}
      />
    )
    await userEvent.type(screen.getByRole("searchbox", { name: "Search" }), "northwind")
    expect(await screen.findByText("1 entry matches")).toBeInTheDocument()
    expect(screen.queryByText(/invited/)).toBeNull()
  })
})

describe("KpiDashboard", () => {
  it("shows the trend of the chosen figure and reads it by keyboard", async () => {
    const user = userEvent.setup()
    const series = [
      { date: "2026-12-01", value: 10 },
      { date: "2026-12-02", value: 20 },
    ]
    render(
      <KpiDashboard
        metrics={[
          { id: "revenue", label: "Revenue", value: 30, previous: 20, series },
          { id: "signups", label: "Signups", value: 12, series },
        ]}
      />
    )
    await user.click(screen.getByRole("tab", { name: /Signups/ }))
    const chart = screen.getByRole("group", { name: /^Signups chart/ })
    chart.focus()
    await user.keyboard("{Home}")
    expect(within(chart.parentElement!).getAllByText(/10/).length).toBeGreaterThan(0)
  })
})

describe("BillingSettings", () => {
  const plans: BillingPlan[] = [
    { id: "free", name: "Free", prices: { month: 0, year: 0 }, features: ["1 user"] },
    { id: "team", name: "Team", prices: { month: 20, year: 200 }, features: ["10 users"] },
  ]

  it("asks before it changes the plan, and keeps the dialog open on an error", async () => {
    const user = userEvent.setup()
    const onChangePlan = vi.fn(() => Promise.reject(new Error("Your card was declined.")))
    render(
      <BillingSettings
        plans={plans}
        subscription={{ planId: "free", interval: "month", status: "active" }}
        onChangePlan={onChangePlan}
      />
    )
    await user.click(screen.getByRole("button", { name: /Team/ }))
    const dialog = await screen.findByRole("alertdialog")
    expect(onChangePlan).not.toHaveBeenCalled()
    await user.click(within(dialog).getAllByRole("button").at(-1)!)
    expect(onChangePlan).toHaveBeenCalledWith({ planId: "team", interval: "month" })
    expect(await within(dialog).findByText("Your card was declined.")).toBeInTheDocument()
  })
})

describe("ResourceTable", () => {
  type Contact = { id: string; name: string; status: string }
  const columns: ResourceColumn<Contact>[] = [
    { id: "name", header: "Name", value: (contact) => contact.name },
    { id: "status", header: "Status", value: (contact) => contact.status },
  ]
  const rows = [
    { id: "1", name: "Ada", status: "active" },
    { id: "2", name: "Bruno", status: "paused" },
  ]

  it("searches the rows and runs a bulk action on the selected ones", async () => {
    const user = userEvent.setup()
    const onRun = vi.fn()
    render(
      <ResourceTable
        title="Contacts"
        rows={rows}
        columns={columns}
        getRowId={(contact) => contact.id}
        getRowLabel={(contact) => contact.name}
        bulkActions={[{ id: "archive", label: "Archive", onRun }]}
      />
    )
    await user.type(screen.getByRole("searchbox"), "bru")
    await waitFor(() => expect(screen.queryByText("Ada")).toBeNull())
    await user.click(screen.getByRole("checkbox", { name: /Bruno/ }))
    await user.click(screen.getByRole("button", { name: "Archive" }))
    expect(onRun).toHaveBeenCalledWith([rows[1]])
  })
})

describe("RecordForm", () => {
  it("checks the fields, then shows an error from the server beside its field", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn(() =>
      Promise.reject(new RecordFormError("Not saved.", { email: "Already in use." }))
    )
    render(
      <RecordForm
        fields={[{ name: "email", label: "Email", type: "email", required: true }]}
        onSubmit={onSubmit}
      />
    )
    const input = screen.getByRole("textbox", { name: /Email/ })
    await user.click(screen.getByRole("button", { name: "Save" }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(input).toBeInvalid()
    await user.type(input, "ada@example.com")
    await user.click(screen.getByRole("button", { name: "Save" }))
    expect(onSubmit).toHaveBeenCalledWith({ email: "ada@example.com" })
    expect(await screen.findByText("Already in use.")).toBeInTheDocument()
  })

  it("deletes only after the name is typed", async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn()
    render(
      <DeleteRecordDialog
        open
        onOpenChange={vi.fn()}
        name="Lumen"
        typeToConfirm
        onDelete={onDelete}
      />
    )
    const button = await screen.findByRole("button", { name: /Delete/ })
    await user.click(button)
    expect(onDelete).not.toHaveBeenCalled()
    await user.type(screen.getByRole("textbox"), "Lumen")
    await user.click(button)
    await waitFor(() => expect(onDelete).toHaveBeenCalledOnce())
  })
})

describe("RecordFields", () => {
  it("saves one field in place", async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<RecordFields fields={[{ id: "phone", label: "Phone", value: "12" }]} onSave={onSave} />)
    await user.click(screen.getByRole("button", { name: "Edit phone" }))
    const input = screen.getByRole("textbox", { name: /Phone/ })
    await user.clear(input)
    await user.type(input, "34{Enter}")
    expect(onSave).toHaveBeenCalledWith("phone", "34")
  })
})

describe("ListDetail", () => {
  it("searches the list and opens an item", async () => {
    const user = userEvent.setup()
    const items = [
      { id: "a", name: "Refund" },
      { id: "b", name: "Export" },
    ]
    render(
      <ListDetail
        items={items}
        listLabel="Tickets"
        getLabel={(item) => item.name}
        searchText={(item) => item.name}
        renderItem={(item) => <ListDetailItem title={item.name} />}
        renderDetail={(item) => <p>Open: {item.name}</p>}
      />
    )
    const list = screen.getByRole("navigation", { name: "Tickets" })
    await user.type(screen.getByRole("searchbox"), "exp")
    expect(await screen.findByText("1 found")).toBeInTheDocument()
    expect(within(list).queryByRole("button", { name: /Refund/ })).toBeNull()
    await user.click(within(list).getByRole("button", { name: /Export/ }))
    expect(screen.getByText("Open: Export")).toBeInTheDocument()
  })
})

describe("ImportWizard", () => {
  it("imports pasted rows", async () => {
    const user = userEvent.setup()
    const onImport = vi.fn()
    render(
      <ImportWizard
        fields={[{ key: "email", label: "Email", type: "email", required: true }]}
        onImport={onImport}
      />
    )
    await user.click(screen.getByRole("button", { name: /paste/i }))
    await user.click(await screen.findByRole("textbox"))
    await user.paste("Email\nada@example.com\nbruno@example.com")
    await user.click(screen.getByRole("button", { name: "Continue" }))
    await screen.findByRole("heading", { name: /match/i })
    await user.click(screen.getByRole("button", { name: "Continue" }))
    await user.click(await screen.findByRole("button", { name: /^Import 2/ }))
    await waitFor(() => expect(onImport).toHaveBeenCalledOnce())
    expect(onImport.mock.calls[0][0]).toEqual([
      { number: 2, values: { email: "ada@example.com" } },
      { number: 3, values: { email: "bruno@example.com" } },
    ])
  })
})

describe("MembersSettings", () => {
  const roles = [{ id: "member", label: "Member" }]

  it("has no controls when nothing can be changed", () => {
    render(
      <MembersSettings
        members={[{ id: "1", name: "Ada", email: "ada@example.com", role: "member" }]}
        roles={roles}
      />
    )
    expect(screen.getByText("ada@example.com")).toBeInTheDocument()
    expect(screen.queryByRole("button")).toBeNull()
  })
})

describe("AiInsightCard", () => {
  it("leaves out a citation without a source and runs the step only when asked", async () => {
    const onAction = vi.fn()
    const action = { id: "task", suggestion: "Call Dana this week.", label: "Create task" }
    render(
      <AiInsightCard
        insight={{
          summary: "Dana wants a longer trial [1] and a discount [2].",
          sources: [{ id: "s1", title: "Call notes" }],
          action,
        }}
        onAction={onAction}
      />
    )
    expect(screen.getAllByRole("button", { name: /^Source/ })).toHaveLength(1)
    expect(screen.queryByText(/\[2\]/)).toBeNull()
    expect(onAction).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole("button", { name: "Create task" }))
    expect(onAction).toHaveBeenCalledWith(action, undefined)
  })
})
