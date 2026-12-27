import assert from "node:assert/strict"
import { test } from "vitest"

import {
  checkRows,
  decodeText,
  detectDateOrder,
  getColumns,
  matchColumns,
  parseDate,
  parseNumber,
  parseTable,
  toCsv,
  type ImportField,
} from "@/components/ui/import-wizard-data"

const cells = (text: string) => parseTable(text).map((row) => row.cells)

test("reads quotes, line breaks inside cells and CRLF", () => {
  assert.deepEqual(cells('a,b\r\n"x, ""y""","1\n2"\r\n6" pipe,z\r\n'), [
    ["a", "b"],
    ['x, "y"', "1\n2"],
    ['6" pipe', "z"],
  ])
})

test("finds the delimiter", () => {
  assert.deepEqual(cells("a;b\n1,5;2\n1,6;3"), [
    ["a", "b"],
    ["1,5", "2"],
    ["1,6", "3"],
  ])
  assert.deepEqual(cells("a\tb\nx, y\t2"), [
    ["a", "b"],
    ["x, y", "2"],
  ])
  assert.deepEqual(cells("sep=|\na|b"), [["a", "b"]])
  assert.deepEqual(cells("email\na@b.co"), [["email"], ["a@b.co"]])
})

test("keeps spreadsheet row numbers across empty rows", () => {
  assert.deepEqual(
    parseTable("a,b\n,\n\n1,2").map((row) => row.number),
    [1, 4]
  )
})

test("reports a quote that never closes", () => {
  assert.throws(() => parseTable('a,b\n1,2\n"3,4\n5,6'), /row 3/)
})

test("decodes UTF-8, UTF-16 and Windows files, refuses workbooks", () => {
  const bytes = (...list: number[]) => new Uint8Array(list).buffer
  assert.equal(decodeText(new TextEncoder().encode("Zoë").buffer), "Zoë")
  assert.equal(decodeText(bytes(0x5a, 0x6f, 0xeb)), "Zoë")
  assert.equal(decodeText(bytes(0xff, 0xfe, 0x5a, 0x00)), "Z")
  assert.throws(() => decodeText(bytes(0x50, 0x4b, 3, 4)), /Save it as CSV/)
  assert.throws(() => decodeText(bytes(1, 0, 2)), /not text/)
})

test("round-trips through toCsv", () => {
  const rows = [
    ["a", 'say "hi"'],
    ["x,y", "1\n2"],
  ]
  assert.deepEqual(cells(toCsv(rows)), rows)
})

test("matches columns by label, key and alias, once each", () => {
  const columns = getColumns(parseTable("E-mail,Full Name,Name,Notes\na@b.co,Ann B,Ann,x"), true)
  const fields = [
    { key: "name", label: "Full name" },
    { key: "nick", label: "Nickname", aliases: ["name"] },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
  ]
  assert.deepEqual(matchColumns(fields, columns), { name: 1, nick: 2, email: 0, phone: null })
})

test("numbers", () => {
  const expected = {
    "1,234.50": 1234.5,
    "1.234,50": 1234.5,
    "1,234": 1234,
    "1.234.567": 1234567,
    "12,5": 12.5,
    "$1 200": 1200,
    "(500)": -500,
    "-3": -3,
    "12 apples": null,
    "": null,
    "-": null,
  }
  for (const [text, value] of Object.entries(expected)) assert.equal(parseNumber(text), value, text)
})

test("dates", () => {
  assert.equal(parseDate("03/04/2026", "mdy"), "2026-03-04")
  assert.equal(parseDate("03/04/2026", "dmy"), "2026-04-03")
  assert.equal(parseDate("31.12.26", "dmy"), "2026-12-31")
  assert.equal(parseDate("2026-02-30", "dmy"), null)
  assert.equal(parseDate("2026-03-05T23:30:00Z", "mdy"), "2026-03-05")
  assert.equal(parseDate("5 Mar 2026", "mdy"), "2026-03-05")
  assert.equal(parseDate("March 5, 2026", "dmy"), "2026-03-05")
  assert.equal(parseDate("soon", "dmy"), null)
  assert.equal(detectDateOrder(["01/02/2026", "13/02/2026"]), "dmy")
  assert.equal(detectDateOrder(["01/02/2026", "02/13/2026"]), "mdy")
  assert.equal(detectDateOrder(["01/02/2026"]), "unclear")
  assert.equal(detectDateOrder(["2026-01-02", ""]), null)
})

test("checks rows and applies edits", () => {
  const fields: ImportField[] = [
    { key: "email", label: "Email", type: "email", required: true, unique: true },
    {
      key: "plan",
      label: "Plan",
      type: "select",
      options: [{ value: "pro", label: "Pro", aliases: ["professional"] }],
    },
    {
      key: "seats",
      label: "Seats",
      type: "number",
      validate: (n) => (Number(n) < 1 ? "At least 1" : undefined),
    },
    { key: "phone", label: "Phone" },
  ]
  const rows = parseTable("a@b.co,PRO,3\nA@b.co,Professional,0\n,gold,x\nbad,,").slice(0)
  const mapping = { email: 0, plan: 1, seats: 2, phone: null }
  const checked = checkRows({ rows, fields, mapping })
  assert.deepEqual(checked[0].values, { email: "a@b.co", plan: "pro", seats: 3, phone: null })
  assert.deepEqual(checked[1].issues, { email: "Same as row 1", seats: "At least 1" })
  assert.deepEqual(checked[2].issues, {
    email: "Email is missing",
    plan: "Not one of the choices",
    seats: "Not a number",
  })
  assert.deepEqual(checked[3].issues, { email: "Not an email address" })
  const fixed = checkRows({ rows, fields, mapping, edits: { "4:email": "c@d.co" } })
  assert.equal(fixed[3].valid, true)
})
