"use client"

import * as React from "react"
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DeleteRecordDialog,
  RecordForm,
  RecordFormDrawer,
  RecordFormError,
  type RecordFormField,
  type RecordFormValues,
  useOptimisticRecords,
} from "@/components/ui/record-form"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

interface Company {
  id: string
  name: string
  email: string
  size: string
  renewal: string
  priority: boolean
}

const sizes = [
  { value: "small", label: "1 to 49 people" },
  { value: "medium", label: "50 to 499 people" },
  { value: "large", label: "500 people or more" },
]

const fields: RecordFormField[] = [
  { name: "name", label: "Company name", required: true, maxLength: 80 },
  {
    name: "email",
    label: "Billing email",
    type: "email",
    required: true,
    description: "Invoices and receipts go here.",
  },
  { name: "website", label: "Website", type: "url", placeholder: "https://" },
  {
    name: "size",
    label: "Company size",
    type: "select",
    options: sizes,
    required: true,
    half: true,
    section: "Contract",
  },
  { name: "renewal", label: "Renewal date", type: "date", half: true },
  {
    name: "discount",
    label: "Discount in %",
    type: "number",
    validate: (value) =>
      Number(value) < 0 || Number(value) > 50 ? "Enter a discount from 0 to 50." : undefined,
  },
  { name: "notes", label: "Notes", type: "textarea" },
  {
    name: "priority",
    label: "Priority support",
    type: "switch",
    description: "Replies within one working hour.",
  },
]

const seed: Company[] = [
  {
    id: "lumen",
    name: "Lumen Health",
    email: "billing@lumen.example",
    size: "medium",
    renewal: "2027-03-01",
    priority: true,
  },
  {
    id: "brightside",
    name: "Brightside Co-op",
    email: "accounts@brightside.example",
    size: "small",
    renewal: "",
    priority: false,
  },
]

const wait = () => new Promise((resolve) => setTimeout(resolve, 800))
const toCompany = (id: string, values: RecordFormValues): Company => ({
  id,
  name: String(values.name),
  email: String(values.email),
  size: String(values.size),
  renewal: String(values.renewal),
  priority: values.priority === true,
})

export default function RecordFormPreview() {
  const [layout, setLayout] = React.useState("drawer")
  const [companies, setCompanies] = React.useState(seed)
  const { items, isPending, save, remove } = useOptimisticRecords(companies)
  const [editing, setEditing] = React.useState<Company | "new" | null>(null)
  const [deleting, setDeleting] = React.useState<Company | null>(null)
  const [message, setMessage] = React.useState("")
  // Keep the form in place while the drawer slides out.
  const [shown, setShown] = React.useState<Company | "new">("new")
  const open = (record: Company | "new") => {
    setShown(record)
    setEditing(record)
  }

  const create = async (values: RecordFormValues) => {
    await wait()
    if (companies.some((company) => company.email === values.email))
      throw new RecordFormError("The company was not saved.", {
        email: "Another company already uses this address.",
      })
    setCompanies((list) => [...list, toCompany(crypto.randomUUID(), values)])
    setMessage(`${values.name} was added.`)
  }
  const edit = async (company: Company, values: RecordFormValues) => {
    const next = toCompany(company.id, values)
    // Not awaited: the drawer closes at once and the list shows the change while it saves.
    save(next, async () => {
      await wait()
      if (next.name === "Fail") throw new Error()
      setCompanies((list) => list.map((item) => (item.id === next.id ? next : item)))
    }).catch(() => setMessage(`${company.name} was not saved. Your change was taken back.`))
  }

  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <ToggleGroup
        aria-label="Layout"
        onValueChange={(value: string[]) => value[0] && setLayout(value[0])}
        value={[layout]}
        variant="outline"
      >
        <ToggleGroupItem value="drawer">Drawer</ToggleGroupItem>
        <ToggleGroupItem value="page">Page</ToggleGroupItem>
      </ToggleGroup>
      {layout === "page" ? (
        <section className="flex flex-col gap-6">
          <h2 className="text-lg/6 font-semibold">New company</h2>
          <RecordForm fields={fields} onSubmit={create} submitLabel="Add company" />
        </section>
      ) : (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg/6 font-semibold">Companies</h2>
            <Button onClick={() => open("new")}>
              <PlusIcon aria-hidden />
              New company
            </Button>
          </div>
          <ul className="divide-y divide-border rounded-lg border border-border">
            {items.map((company) => (
              <li
                aria-busy={isPending(company.id)}
                className="flex items-center gap-2 px-4 py-3 text-sm/5"
                key={company.id}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{company.name}</p>
                  <p className="truncate text-muted-foreground">
                    {isPending(company.id) ? "Saving…" : company.email}
                  </p>
                </div>
                <Button
                  aria-label={`Edit ${company.name}`}
                  onClick={() => open(company)}
                  size="icon-sm"
                  variant="ghost"
                >
                  <PencilIcon aria-hidden />
                </Button>
                <Button
                  aria-label={`Delete ${company.name}`}
                  onClick={() => setDeleting(company)}
                  size="icon-sm"
                  variant="ghost"
                >
                  <Trash2Icon aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p aria-live="polite" className="text-sm/5 text-muted-foreground">
        {message}
      </p>

      <RecordFormDrawer
        description={shown === "new" ? "Add a company you work with." : undefined}
        fields={fields}
        onOpenChange={(next) => !next && setEditing(null)}
        onSubmit={(values) => (shown === "new" ? create(values) : edit(shown, values))}
        open={editing !== null}
        submitLabel={shown === "new" ? "Add company" : "Save changes"}
        title={shown === "new" ? "New company" : `Edit ${shown.name}`}
        values={
          shown === "new"
            ? undefined
            : {
                name: shown.name,
                email: shown.email,
                size: shown.size,
                renewal: shown.renewal,
                priority: shown.priority,
              }
        }
      />
      <DeleteRecordDialog
        description="Its deals, notes and invoices are deleted too. This can’t be undone."
        name={deleting?.name ?? ""}
        onDelete={async () => {
          if (!deleting) return
          await remove(deleting.id, async () => {
            await wait()
            setCompanies((list) => list.filter((item) => item.id !== deleting.id))
          })
        }}
        onOpenChange={(next) => !next && setDeleting(null)}
        open={deleting !== null}
        typeToConfirm
      />
    </div>
  )
}
