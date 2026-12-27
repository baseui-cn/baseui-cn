"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { ImportWizard, type ImportField } from "@/components/ui/import-wizard"

const fields: ImportField[] = [
  {
    key: "name",
    label: "Name",
    required: true,
    aliases: ["Full name", "Contact"],
    example: "Ada Osei",
  },
  {
    key: "email",
    label: "Email",
    type: "email",
    required: true,
    unique: true,
    aliases: ["Email address", "Mail"],
    example: "ada@example.com",
  },
  { key: "company", label: "Company", aliases: ["Organisation", "Account"], example: "Northwind" },
  {
    key: "plan",
    label: "Plan",
    type: "select",
    options: [
      { value: "free", label: "Free" },
      { value: "team", label: "Team", aliases: ["Teams"] },
      { value: "business", label: "Business" },
    ],
    example: "Team",
  },
  {
    key: "seats",
    label: "Seats",
    type: "number",
    validate: (value) => (Number(value) < 1 ? "Must be 1 or more" : undefined),
    example: "12",
  },
  {
    key: "renewsOn",
    label: "Renewal date",
    type: "date",
    aliases: ["Renews", "Renewal"],
    example: "2027-03-31",
  },
]

const people = [
  ["Ada Osei", "ada@northwind.example", "Northwind", "Team", "12", "03/04/2027"],
  ["Bruno Lima", "bruno@fabrikam.example", "Fabrikam", "Enterprise", "140", "11/02/2027"],
  ["Chen Wei", "chen.contoso.example", "Contoso", "Business", "36", "09/09/2027"],
  ["Dana Petrova", "dana@tailspin.example", "Tailspin", "Free", "1", "01/12/2027"],
  ["", "office@wingtip.example", "Wingtip", "Team", "8", "05/05/2027"],
  ["Femi Adeyemi", "femi@litware.example", "Litware", "Enterprise", "75", "10/08/2027"],
  ["Greta Holm", "greta@adatum.example", "Adatum", "Teams", "0", "07/06/2027"],
  ["Hugo Marchand", "ada@northwind.example", "Northwind", "Team", "12", "03/04/2027"],
]

function downloadSample() {
  const rows = [["Full name", "Email address", "Company", "Plan", "Seats", "Renews", "Notes"]]
  for (const person of people) rows.push([...person, ""])
  for (let index = 1; index <= 240; index += 1) {
    rows.push([
      `Contact ${index}`,
      `contact${index}@example.com`,
      `Company ${1 + (index % 40)}`,
      ["Free", "Team", "Business"][index % 3],
      String(1 + (index % 60)),
      `0${1 + (index % 9)}/0${1 + (index % 7)}/2027`,
      "",
    ])
  }
  const link = document.createElement("a")
  link.href = URL.createObjectURL(new Blob([rows.map((row) => row.join(",")).join("\n")]))
  link.download = "contacts.csv"
  link.click()
}

export default function ImportWizardPreview() {
  return (
    <div className="flex w-full max-w-4xl flex-col items-start gap-3">
      <ImportWizard
        fields={fields}
        itemName={["contact", "contacts"]}
        onImport={async (rows, { onProgress }) => {
          for (let saved = 0; saved < rows.length; saved += 50) {
            await new Promise((resolve) => setTimeout(resolve, 250))
            onProgress(saved + 50)
          }
        }}
        title="Import contacts"
      />
      <Button onClick={downloadSample} size="sm" variant="ghost">
        Get a sample file with mistakes in it
      </Button>
    </div>
  )
}
